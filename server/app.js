import crypto from 'node:crypto';
import { getDb, formatUser, formatPackage, formatBooking } from './db.js';
import { hashPassword, verifyPassword, createToken, verifyToken } from './auth.js';
import { handlePaymentRoutes } from './routes/paymentRoutes.js';
import { paymentModel } from './models/paymentModel.js';

const VALID_BOOKING_STATUSES = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];

function isValidAvatarUrl(value) {
  if (!value) return true;
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (/^https?:\/\/\S+$/i.test(trimmed)) {
    return trimmed.length <= 512;
  }
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[a-z0-9+/=]+$/i.test(trimmed)) {
    return trimmed.length <= 450000;
  }
  return false;
}

async function getCustomerBookingsRows(db, user) {
  return await db.
  prepare(
    `SELECT b.*,
              p.duration AS package_duration,
              p.location AS package_location,
              p.image AS package_image,
              p.inclusions AS package_inclusions,
              inv.id AS invoice_id,
              inv.invoice_number AS invoice_number
       FROM bookings b
       LEFT JOIN packages p ON b.package_id = p.id
       LEFT JOIN invoices inv ON inv.booking_id = b.id
       WHERE b.user_id = ? OR (b.user_id IS NULL AND LOWER(b.customer_email) = LOWER(?))
       ORDER BY b.created_at DESC`
  ).
  all(user.id, user.email);
}

function sendJson(res, statusCode, data) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data));
}

function setCorsHeaders(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    if (req.body && typeof req.body === 'object') {
      resolve(req.body);
      return;
    }

    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 2 * 1024 * 1024) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      if (!raw.trim()) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

async function getAuthUser(req) {
  const authHeader = req.headers.authorization || req.headers.Authorization || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  const payload = verifyToken(token);
  if (!payload) return null;

  const db = await getDb();
  const row = await db.prepare('SELECT * FROM users WHERE id = ?').get(payload.sub);
  return formatUser(row);
}

function slugify(value) {
  return String(value || '').
  toLowerCase().
  trim().
  replace(/[^a-z0-9]+/g, '-').
  replace(/^-+|-+$/g, '').
  slice(0, 48);
}

function normalizeStringArray(input) {
  if (Array.isArray(input)) {
    return input.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof input === 'string') {
    return input.
    split(/[\n,]+/).
    map((item) => item.trim()).
    filter(Boolean);
  }
  return [];
}

function validatePackageInput(body) {
  const errors = {};
  const packageName = String(body.packageName || '').trim();
  const destination = String(body.destination || '').trim();
  const location = String(body.location || '').trim() || destination;
  const description = String(body.description || '').trim();
  const duration = String(body.duration || '').trim();
  const pricePerPerson = Number(body.pricePerPerson);
  const availableSeats = Number(body.availableSeats);

  if (!packageName) errors.packageName = 'Package name is required.';
  if (!destination) errors.destination = 'Destination is required.';
  if (!description) errors.description = 'Description is required.';
  if (!duration) errors.duration = 'Duration is required.';
  if (!Number.isFinite(pricePerPerson) || pricePerPerson <= 0) {
    errors.pricePerPerson = 'Price must be a positive number.';
  }
  if (!Number.isInteger(availableSeats) || availableSeats < 0) {
    errors.availableSeats = 'Available seats must be a non-negative integer.';
  }

  const images = normalizeStringArray(body.images);
  const primaryImage = String(body.image || '').trim() || images[0] || '';
  if (!primaryImage) {
    errors.image = 'At least one package image URL is required.';
  }

  const mergedImages = primaryImage ?
  [primaryImage, ...images.filter((img) => img !== primaryImage)] :
  images;

  const availableDates = normalizeStringArray(body.availableDates);
  const inclusions = normalizeStringArray(body.inclusions);
  const exclusions = normalizeStringArray(body.exclusions);
  const highlights = normalizeStringArray(body.highlights);

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: {
      packageName,
      destination,
      location,
      description,
      pricePerPerson,
      duration,
      availableDates,
      image: primaryImage,
      images: mergedImages,
      inclusions,
      exclusions,
      highlights: highlights.length > 0 ? highlights : inclusions.slice(0, 4),
      availableSeats
    }
  };
}

export async function handleApiRequest(req, res) {
  setCorsHeaders(res);

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  const url = new URL(req.url, 'http://localhost');
  const pathname = url.pathname.replace(/\/+$/, '') || '/';
  const method = req.method.toUpperCase();
  const db = await getDb();

  try {
    if (method === 'GET' && pathname === '/api/health') {
      return sendJson(res, 200, { ok: true, service: 'travelease-api' });
    }

    const handledByPaymentModule = await handlePaymentRoutes({
      req,
      res,
      pathname,
      method,
      url,
      db,
      helpers: { sendJson, readJsonBody, getAuthUser }
    });
    if (handledByPaymentModule) return;

    // ---------------- AUTH ----------------
    if (method === 'POST' && pathname === '/api/auth/register') {
      const body = await readJsonBody(req);
      const fullName = String(body.fullName || '').trim();
      const email = String(body.email || '').trim().toLowerCase();
      const phone = String(body.phone || '').trim();
      const password = String(body.password || '');

      if (fullName.length < 2) {
        return sendJson(res, 400, { message: 'Full name must be at least 2 characters.' });
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return sendJson(res, 400, { message: 'Please enter a valid email address.' });
      }
      if (phone.replace(/\D/g, '').length < 10) {
        return sendJson(res, 400, { message: 'Please enter a valid phone number.' });
      }
      if (password.length < 6) {
        return sendJson(res, 400, { message: 'Password must be at least 6 characters.' });
      }

      const existing = await db.prepare('SELECT id FROM users WHERE email = ?').get(email);
      if (existing) {
        return sendJson(res, 409, { message: 'An account with this email is already registered.' });
      }

      const id = `usr_${crypto.randomUUID().slice(0, 8)}`;
      const createdAt = new Date().toISOString();
      await db.prepare(`
        INSERT INTO users (id, full_name, email, phone, password_hash, role, created_at)
        VALUES (?, ?, ?, ?, ?, 'customer', ?)
      `).run(id, fullName, email, phone, hashPassword(password), createdAt);

      const user = formatUser(await db.prepare('SELECT * FROM users WHERE id = ?').get(id));
      const token = createToken(user);
      return sendJson(res, 201, {
        token,
        user,
        message: `Welcome aboard, ${user.fullName}! Your account has been created.`
      });
    }

    if (method === 'POST' && pathname === '/api/auth/login') {
      const body = await readJsonBody(req);
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');

      const row = await db.prepare('SELECT * FROM users WHERE email = ?').get(email);
      if (!row || !verifyPassword(password, row.password_hash)) {
        return sendJson(res, 401, {
          message: 'Invalid email or password. Please verify your credentials.'
        });
      }

      const user = formatUser(row);
      const token = createToken(user);
      return sendJson(res, 200, {
        token,
        user,
        message: `Welcome back, ${user.fullName}!`
      });
    }

    if (method === 'GET' && pathname === '/api/auth/me') {
      const user = await getAuthUser(req);
      if (!user) {
        return sendJson(res, 401, { message: 'Authentication required.' });
      }
      return sendJson(res, 200, { user });
    }

    if (method === 'POST' && pathname === '/api/auth/reset-password') {
      const body = await readJsonBody(req);
      const email = String(body.email || '').trim().toLowerCase();
      const newPassword = String(body.newPassword || '');

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return sendJson(res, 400, { message: 'Enter a valid registered email address.' });
      }
      if (newPassword.length < 6) {
        return sendJson(res, 400, { message: 'New password must be at least 6 characters.' });
      }

      const row = await db.prepare('SELECT * FROM users WHERE email = ?').get(email);
      if (!row) {
        return sendJson(res, 404, { message: 'No registered account found for that email address.' });
      }
      if (row.role === 'admin') {
        return sendJson(res, 403, {
          message: 'Admin passwords cannot be reset through the public demo reset tool.'
        });
      }

      await db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(
        hashPassword(newPassword),
        row.id
      );
      return sendJson(res, 200, {
        message: 'Password updated. You can now log in with your new password.'
      });
    }

    // ---------------- PUBLIC PACKAGES & BOOKINGS ----------------
    if (method === 'GET' && pathname === '/api/packages') {
      const rows = await db.prepare('SELECT * FROM packages ORDER BY created_at ASC').all();
      return sendJson(res, 200, { packages: rows.map(formatPackage) });
    }

    const publicPackageMatch = pathname.match(/^\/api\/packages\/([^/]+)$/);
    if (method === 'GET' && publicPackageMatch) {
      const row = await db.prepare('SELECT * FROM packages WHERE id = ?').get(publicPackageMatch[1]);
      if (!row) return sendJson(res, 404, { message: 'Tour package not found.' });
      return sendJson(res, 200, { package: formatPackage(row) });
    }

    if (method === 'POST' && pathname === '/api/bookings') {
      const body = await readJsonBody(req);
      const authUser = await getAuthUser(req);

      const customerName = String(body.customerName || '').trim();
      const customerEmail = String(body.customerEmail || '').trim().toLowerCase();
      const customerPhone = String(body.customerPhone || '').trim();
      const travelDate = String(body.travelDate || '').trim();
      const specialRequests = String(body.specialRequests || '').trim();
      const travellers = Number(body.travellers);
      const packageId = body.packageId || body.backendPackageId || null;

      if (!customerName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail) || !customerPhone) {
        return sendJson(res, 400, { message: 'Customer name, valid email, and phone are required.' });
      }
      if (!travelDate) {
        return sendJson(res, 400, { message: 'Travel date is required.' });
      }
      if (!Number.isInteger(travellers) || travellers < 1) {
        return sendJson(res, 400, { message: 'At least 1 traveller is required.' });
      }

      let pkgRow = null;
      if (packageId) {
        pkgRow = await db.prepare('SELECT * FROM packages WHERE id = ?').get(packageId);
      } else if (body.packageName) {
        pkgRow = await db.prepare('SELECT * FROM packages WHERE package_name = ?').get(body.packageName);
      }

      const destination = pkgRow ? pkgRow.destination : String(body.destination || '').trim();
      const packageName = pkgRow ? pkgRow.package_name : String(body.packageName || '').trim();
      if (!destination || !packageName) {
        return sendJson(res, 400, { message: 'Selected tour package is required.' });
      }

      const unitPrice = pkgRow ? Number(pkgRow.price_per_person) : Number(body.totalPrice) / travellers;
      const totalPrice = Number.isFinite(unitPrice) ? Math.round(unitPrice * travellers * 100) / 100 : Number(body.totalPrice) || 0;

      let matchedUserId = authUser?.id || null;
      if (!matchedUserId) {
        const userByEmail = await db.prepare('SELECT id FROM users WHERE email = ?').get(customerEmail);
        if (userByEmail) matchedUserId = userByEmail.id;
      }

      const bookingId = `bkg_${crypto.randomUUID().slice(0, 8)}`;
      const bookingReference = `TE-${Math.floor(100000 + Math.random() * 900000)}`;
      const now = new Date().toISOString();

      let seatError = null;
      await db.transaction(async (tx) => {
        if (pkgRow) {
          if (pkgRow.available_seats < travellers) {
            seatError = `Only ${pkgRow.available_seats} seat(s) remain for ${pkgRow.package_name}.`;
            return;
          }
          await tx.prepare('UPDATE packages SET available_seats = available_seats - ?, updated_at = ? WHERE id = ?').run(
            travellers,
            now,
            pkgRow.id
          );
        }

        await tx.prepare(`
          INSERT INTO bookings (
            id, booking_reference, user_id, package_id, customer_name, customer_email,
            customer_phone, destination, package_name, travel_date, travellers,
            special_requests, total_price, status, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', ?, ?)
        `).run(
          bookingId,
          bookingReference,
          matchedUserId,
          pkgRow ? pkgRow.id : null,
          customerName,
          customerEmail,
          customerPhone,
          destination,
          packageName,
          travelDate,
          travellers,
          specialRequests,
          totalPrice,
          now,
          now
        );
      });
      if (seatError) return sendJson(res, 400, { message: seatError });

      const created = await db.prepare('SELECT * FROM bookings WHERE id = ?').get(bookingId);
      return sendJson(res, 201, formatBooking(created));
    }

    // ---------------- CUSTOMER DASHBOARD, BOOKINGS & PROFILE ----------------
    if (pathname.startsWith('/api/customer')) {
      const authUser = await getAuthUser(req);
      if (!authUser) {
        return sendJson(res, 401, { message: 'Authentication required. Please log in to continue.' });
      }

      if (method === 'GET' && pathname === '/api/customer/dashboard') {
        const allBookings = (await getCustomerBookingsRows(db, authUser)).map(formatBooking);
        const todayIso = new Date().toISOString().slice(0, 10);

        const totalBookings = allBookings.length;
        const upcomingBookings = allBookings.filter(
          (b) => (b.status === 'Confirmed' || b.status === 'Pending') && b.travelDate >= todayIso
        ).length;
        const completedBookings = allBookings.filter((b) => b.status === 'Completed').length;
        const cancelledBookings = allBookings.filter((b) => b.status === 'Cancelled').length;
        const pendingBookings = allBookings.filter((b) => b.status === 'Pending').length;
        const confirmedBookings = allBookings.filter((b) => b.status === 'Confirmed').length;
        const totalSpent = allBookings.
        filter((b) => b.status !== 'Cancelled').
        reduce((sum, b) => sum + b.totalPrice, 0);
        const invoiceCount = (await paymentModel.findInvoicesByUser(db, authUser)).length;
        const unpaidBookings = allBookings.filter(
          (b) => b.status !== 'Cancelled' && b.paymentStatus !== 'Paid'
        ).length;

        return sendJson(res, 200, {
          stats: {
            totalBookings,
            upcomingBookings,
            completedBookings,
            cancelledBookings,
            pendingBookings,
            confirmedBookings,
            totalSpent,
            invoiceCount,
            unpaidBookings
          },
          recentBookings: allBookings.slice(0, 5)
        });
      }

      if (method === 'GET' && pathname === '/api/customer/bookings') {
        const status = (url.searchParams.get('status') || 'All').trim();
        const search = (url.searchParams.get('search') || '').trim().toLowerCase();
        const fromDate = (url.searchParams.get('fromDate') || '').trim();
        const toDate = (url.searchParams.get('toDate') || '').trim();
        const sort = (url.searchParams.get('sort') || 'newest').trim();

        let bookings = (await getCustomerBookingsRows(db, authUser)).map(formatBooking);

        bookings = bookings.filter((b) => {
          if (status !== 'All' && b.status !== status) return false;
          if (fromDate && b.travelDate < fromDate) return false;
          if (toDate && b.travelDate > toDate) return false;
          if (search) {
            const haystack = `${b.bookingReference} ${b.packageName} ${b.destination} ${b.id}`.toLowerCase();
            if (!haystack.includes(search)) return false;
          }
          return true;
        });

        bookings.sort((a, b) => {
          switch (sort) {
            case 'oldest':
              return new Date(a.createdAt) - new Date(b.createdAt);
            case 'travel_asc':
              return a.travelDate.localeCompare(b.travelDate);
            case 'travel_desc':
              return b.travelDate.localeCompare(a.travelDate);
            case 'amount_desc':
              return b.totalPrice - a.totalPrice;
            case 'amount_asc':
              return a.totalPrice - b.totalPrice;
            case 'newest':
            default:
              return new Date(b.createdAt) - new Date(a.createdAt);
          }
        });

        return sendJson(res, 200, { bookings });
      }

      const customerBookingMatch = pathname.match(/^\/api\/customer\/bookings\/([^/]+)$/);
      if (method === 'GET' && customerBookingMatch) {
        const bookingId = customerBookingMatch[1];
        const row = await db.
        prepare(
          `SELECT b.*,
                    p.duration AS package_duration,
                    p.location AS package_location,
                    p.image AS package_image,
                    p.inclusions AS package_inclusions,
                    inv.id AS invoice_id,
                    inv.invoice_number AS invoice_number
             FROM bookings b
             LEFT JOIN packages p ON b.package_id = p.id
             LEFT JOIN invoices inv ON inv.booking_id = b.id
             WHERE b.id = ? OR b.booking_reference = ?`
        ).
        get(bookingId, bookingId);

        if (!row) {
          return sendJson(res, 404, { message: 'Booking not found.' });
        }

        const isOwner =
        row.user_id === authUser.id ||
        !row.user_id && row.customer_email.toLowerCase() === authUser.email.toLowerCase();

        if (!isOwner) {
          return sendJson(res, 403, { message: 'Forbidden. You can only access your own bookings.' });
        }

        return sendJson(res, 200, { booking: formatBooking(row) });
      }

      if (method === 'GET' && pathname === '/api/customer/profile') {
        return sendJson(res, 200, { user: authUser });
      }

      if (method === 'PUT' && pathname === '/api/customer/profile') {
        const body = await readJsonBody(req);
        const fullName = String(body.fullName || '').trim();
        const email = String(body.email || '').trim().toLowerCase();
        const phone = String(body.phone || '').trim();
        const avatarUrl = typeof body.avatarUrl === 'string' ? body.avatarUrl.trim() : authUser.avatarUrl || '';

        const errors = {};
        if (fullName.length < 2) {
          errors.fullName = 'Full name must be at least 2 characters.';
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          errors.email = 'Please enter a valid email address.';
        }
        const phoneDigits = phone.replace(/\D/g, '');
        if (phoneDigits.length < 10 || phoneDigits.length > 15) {
          errors.phone = 'Please enter a valid phone number (10-15 digits).';
        }
        if (!isValidAvatarUrl(avatarUrl)) {
          errors.avatarUrl = 'Profile picture must be a valid http(s) URL or image under 320 KB.';
        }

        if (Object.keys(errors).length > 0) {
          return sendJson(res, 400, {
            message: 'Please correct the highlighted profile fields.',
            errors
          });
        }

        const emailOwner = await db.
        prepare('SELECT id FROM users WHERE LOWER(email) = LOWER(?) AND id != ?').
        get(email, authUser.id);
        if (emailOwner) {
          return sendJson(res, 409, {
            message: 'Another account is already using this email address.',
            errors: { email: 'This email address is already registered.' }
          });
        }

        await db.prepare(
          'UPDATE users SET full_name = ?, email = ?, phone = ?, avatar_url = ? WHERE id = ?'
        ).run(fullName, email, phone, avatarUrl, authUser.id);

        const updatedUser = formatUser(await db.prepare('SELECT * FROM users WHERE id = ?').get(authUser.id));
        const token = createToken(updatedUser);

        return sendJson(res, 200, {
          user: updatedUser,
          token,
          message: 'Your profile details have been updated.'
        });
      }
    }

    // ---------------- ADMIN AUTHORIZATION GUARD ----------------
    if (pathname.startsWith('/api/admin')) {
      const authUser = await getAuthUser(req);
      if (!authUser) {
        return sendJson(res, 401, { message: 'Authentication required. Please log in as an administrator.' });
      }
      if (authUser.role !== 'admin') {
        return sendJson(res, 403, { message: 'Forbidden. Administrator privileges are required.' });
      }

      // 1. Dashboard Overview
      if (method === 'GET' && pathname === '/api/admin/dashboard') {
        const totalPackages = (await db.prepare('SELECT COUNT(*) AS count FROM packages').get()).count;
        const totalCustomers = (await db.
        prepare("SELECT COUNT(*) AS count FROM users WHERE role = 'customer'").
        get()).count;
        const totalBookings = (await db.prepare('SELECT COUNT(*) AS count FROM bookings').get()).count;
        const pendingBookings = (await db.
        prepare("SELECT COUNT(*) AS count FROM bookings WHERE status = 'Pending'").
        get()).count;
        const confirmedBookings = (await db.
        prepare("SELECT COUNT(*) AS count FROM bookings WHERE status = 'Confirmed'").
        get()).count;
        const cancelledBookings = (await db.
        prepare("SELECT COUNT(*) AS count FROM bookings WHERE status = 'Cancelled'").
        get()).count;
        const totalRevenueRow = await db.
        prepare("SELECT COALESCE(SUM(total_price), 0) AS revenue FROM bookings WHERE status != 'Cancelled'").
        get();

        const recentRows = await db.
        prepare('SELECT * FROM bookings ORDER BY created_at DESC LIMIT 8').
        all();
        const paymentStats = await paymentModel.getAdminPaymentStats(db);

        return sendJson(res, 200, {
          stats: {
            totalPackages,
            totalCustomers,
            totalBookings,
            pendingBookings,
            confirmedBookings,
            cancelledBookings,
            totalRevenue: Number(totalRevenueRow.revenue || 0)
          },
          paymentStats,
          recentBookings: recentRows.map(formatBooking)
        });
      }

      // 2. Tour Package Management
      if (method === 'GET' && pathname === '/api/admin/packages') {
        const rows = await db.prepare('SELECT * FROM packages ORDER BY created_at DESC').all();
        return sendJson(res, 200, { packages: rows.map(formatPackage) });
      }

      if (method === 'POST' && pathname === '/api/admin/packages') {
        const body = await readJsonBody(req);
        const validation = validatePackageInput(body);
        if (!validation.isValid) {
          return sendJson(res, 400, {
            message: 'Please fix the highlighted package details.',
            errors: validation.errors
          });
        }

        const d = validation.data;
        const baseSlug = slugify(d.packageName) || 'package';
        const id = `${baseSlug}-${crypto.randomUUID().slice(0, 5)}`;
        const now = new Date().toISOString();

        await db.prepare(`
          INSERT INTO packages (
            id, package_name, destination, location, description, price_per_person,
            duration, available_dates, image, images, inclusions, exclusions,
            highlights, available_seats, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          id,
          d.packageName,
          d.destination,
          d.location,
          d.description,
          d.pricePerPerson,
          d.duration,
          JSON.stringify(d.availableDates),
          d.image,
          JSON.stringify(d.images),
          JSON.stringify(d.inclusions),
          JSON.stringify(d.exclusions),
          JSON.stringify(d.highlights),
          d.availableSeats,
          now,
          now
        );

        const created = await db.prepare('SELECT * FROM packages WHERE id = ?').get(id);
        return sendJson(res, 201, {
          package: formatPackage(created),
          message: `Package "${d.packageName}" added successfully.`
        });
      }

      const adminPkgMatch = pathname.match(/^\/api\/admin\/packages\/([^/]+)$/);
      if (adminPkgMatch) {
        const pkgId = adminPkgMatch[1];
        const existing = await db.prepare('SELECT * FROM packages WHERE id = ?').get(pkgId);
        if (!existing) {
          return sendJson(res, 404, { message: 'Tour package not found.' });
        }

        if (method === 'PUT') {
          const body = await readJsonBody(req);
          const validation = validatePackageInput(body);
          if (!validation.isValid) {
            return sendJson(res, 400, {
              message: 'Please fix the highlighted package details.',
              errors: validation.errors
            });
          }

          const d = validation.data;
          const now = new Date().toISOString();
          await db.prepare(`
            UPDATE packages SET
              package_name = ?,
              destination = ?,
              location = ?,
              description = ?,
              price_per_person = ?,
              duration = ?,
              available_dates = ?,
              image = ?,
              images = ?,
              inclusions = ?,
              exclusions = ?,
              highlights = ?,
              available_seats = ?,
              updated_at = ?
            WHERE id = ?
          `).run(
            d.packageName,
            d.destination,
            d.location,
            d.description,
            d.pricePerPerson,
            d.duration,
            JSON.stringify(d.availableDates),
            d.image,
            JSON.stringify(d.images),
            JSON.stringify(d.inclusions),
            JSON.stringify(d.exclusions),
            JSON.stringify(d.highlights),
            d.availableSeats,
            now,
            pkgId
          );

          const updated = await db.prepare('SELECT * FROM packages WHERE id = ?').get(pkgId);
          return sendJson(res, 200, {
            package: formatPackage(updated),
            message: `Package "${d.packageName}" updated successfully.`
          });
        }

        if (method === 'DELETE') {
          await db.prepare('DELETE FROM packages WHERE id = ?').run(pkgId);
          return sendJson(res, 200, {
            deletedId: pkgId,
            message: `Package "${existing.package_name}" deleted successfully.`
          });
        }
      }

      // 3. Customer Management
      if (method === 'GET' && pathname === '/api/admin/customers') {
        const search = (url.searchParams.get('search') || '').trim().toLowerCase();
        const customers = await db.
        prepare(
          `SELECT u.id, u.full_name, u.email, u.phone, u.role, u.created_at,
                    COUNT(b.id) AS total_bookings,
                    COALESCE(SUM(CASE WHEN b.status != 'Cancelled' THEN b.total_price ELSE 0 END), 0) AS total_spent,
                    MAX(b.created_at) AS last_booking_at
             FROM users u
             LEFT JOIN bookings b ON (b.user_id = u.id OR LOWER(b.customer_email) = LOWER(u.email))
             WHERE u.role = 'customer'
             GROUP BY u.id
             ORDER BY u.created_at DESC`
        ).
        all();

        const formatted = customers.
        map((row) => ({
          ...formatUser(row),
          totalBookings: Number(row.total_bookings || 0),
          totalSpent: Number(row.total_spent || 0),
          lastBookingAt: row.last_booking_at || null
        })).
        filter((cust) => {
          if (!search) return true;
          return (
            cust.fullName.toLowerCase().includes(search) ||
            cust.email.toLowerCase().includes(search));

        });

        return sendJson(res, 200, { customers: formatted });
      }

      const adminCustomerMatch = pathname.match(/^\/api\/admin\/customers\/([^/]+)$/);
      if (method === 'GET' && adminCustomerMatch) {
        const custId = adminCustomerMatch[1];
        const row = await db.
        prepare("SELECT * FROM users WHERE id = ? AND role = 'customer'").
        get(custId);
        if (!row) {
          return sendJson(res, 404, { message: 'Customer not found.' });
        }

        const bookings = (await db.
        prepare(
          `SELECT * FROM bookings
             WHERE user_id = ? OR LOWER(customer_email) = LOWER(?)
             ORDER BY created_at DESC`
        ).
        all(row.id, row.email)).
        map(formatBooking);

        const totalSpent = bookings.
        filter((b) => b.status !== 'Cancelled').
        reduce((sum, b) => sum + b.totalPrice, 0);

        return sendJson(res, 200, {
          customer: {
            ...formatUser(row),
            totalBookings: bookings.length,
            totalSpent
          },
          bookings
        });
      }

      // 4. Booking Management
      if (method === 'GET' && pathname === '/api/admin/bookings') {
        const status = (url.searchParams.get('status') || 'All').trim();
        const search = (url.searchParams.get('search') || '').trim().toLowerCase();

        const rows = await db.
        prepare(
          `SELECT b.*, inv.id AS invoice_id, inv.invoice_number AS invoice_number
             FROM bookings b
             LEFT JOIN invoices inv ON inv.booking_id = b.id
             ORDER BY b.created_at DESC`
        ).
        all();
        const formatted = rows.map(formatBooking).filter((b) => {
          const matchesStatus = status === 'All' || b.status === status;
          if (!matchesStatus) return false;
          if (!search) return true;
          return (
            b.customerName.toLowerCase().includes(search) ||
            b.bookingReference.toLowerCase().includes(search) ||
            b.id.toLowerCase().includes(search));

        });

        return sendJson(res, 200, { bookings: formatted });
      }

      const adminBookingStatusMatch = pathname.match(/^\/api\/admin\/bookings\/([^/]+)\/status$/);
      if (method === 'PATCH' && adminBookingStatusMatch) {
        const bookingId = adminBookingStatusMatch[1];
        const body = await readJsonBody(req);
        const nextStatus = String(body.status || '').trim();

        if (!VALID_BOOKING_STATUSES.includes(nextStatus)) {
          return sendJson(res, 400, {
            message: 'Invalid status. Must be Pending, Confirmed, Completed, or Cancelled.'
          });
        }

        const existing = await db.prepare('SELECT * FROM bookings WHERE id = ?').get(bookingId);
        if (!existing) {
          return sendJson(res, 404, { message: 'Booking not found.' });
        }

        const now = new Date().toISOString();
        const prevStatus = existing.status;

        let capacityError = null;
        await db.transaction(async (tx) => {
          if (existing.package_id && prevStatus !== nextStatus) {
            const pkg = await tx.prepare('SELECT * FROM packages WHERE id = ?').get(existing.package_id);

            if (pkg) {
              if (prevStatus !== 'Cancelled' && nextStatus === 'Cancelled') {
                await tx.prepare(
                  'UPDATE packages SET available_seats = available_seats + ?, updated_at = ? WHERE id = ?'
                ).run(existing.travellers, now, pkg.id);
              } else if (prevStatus === 'Cancelled' && nextStatus !== 'Cancelled') {
                if (pkg.available_seats < existing.travellers) {
                  capacityError = `Cannot reactivate booking: only ${pkg.available_seats} seat(s) left in ${pkg.package_name}.`;
                  return;
                }
                await tx.prepare(
                  'UPDATE packages SET available_seats = available_seats - ?, updated_at = ? WHERE id = ?'
                ).run(existing.travellers, now, pkg.id);
              }
            }
          }

          if (capacityError) return;
          await tx.prepare('UPDATE bookings SET status = ?, updated_at = ? WHERE id = ?').run(
            nextStatus,
            now,
            bookingId
          );
        });
        if (capacityError) return sendJson(res, 400, { message: capacityError });

        const updated = await db.prepare('SELECT * FROM bookings WHERE id = ?').get(bookingId);
        return sendJson(res, 200, {
          booking: formatBooking(updated),
          message: `Booking ${updated.booking_reference} marked as ${nextStatus}.`
        });
      }

      const adminBookingMatch = pathname.match(/^\/api\/admin\/bookings\/([^/]+)$/);
      if (method === 'GET' && adminBookingMatch) {
        const row = await db.prepare('SELECT * FROM bookings WHERE id = ?').get(adminBookingMatch[1]);
        if (!row) {
          return sendJson(res, 404, { message: 'Booking not found.' });
        }
        return sendJson(res, 200, { booking: formatBooking(row) });
      }
    }

    return sendJson(res, 404, { message: `API route not found: ${method} ${pathname}` });
  } catch (error) {
    console.error('[TravelEase API Error]', error);
    return sendJson(res, 500, { message: error.message || 'Internal server error' });
  }
}
