import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { hashPassword } from './auth.js';
import { createClient } from '@libsql/client';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'travelease.db');

let dbInstance = null;
let dbInitPromise = null;

class LibSqlDatabase {
  constructor(client) {
    this.client = client;
  }

  prepare(sql) {
    return {
      all: async (...args) => {
        const result = await this.client.execute({ sql, args });
        return result.rows.map((row) => ({ ...row }));
      },
      get: async (...args) => {
        const result = await this.client.execute({ sql, args });
        return result.rows[0] ? { ...result.rows[0] } : undefined;
      },
      run: async (...args) => this.client.execute({ sql, args })
    };
  }

  exec(sql) {
    return this.client.executeMultiple(sql);
  }

  async transaction(callback) {
    const tx = await this.client.transaction('write');
    const transactionDb = new LibSqlDatabase(tx);
    try {
      const result = await callback(transactionDb);
      await tx.commit();
      return result;
    } catch (error) {
      await tx.rollback();
      throw error;
    }
  }
}

class LocalSqliteDatabase {
  constructor(database) {
    this.database = database;
  }

  prepare(sql) {
    return this.database.prepare(sql);
  }

  exec(sql) {
    return this.database.exec(sql);
  }

  async transaction(callback) {
    this.database.exec('BEGIN IMMEDIATE');
    try {
      const result = await callback(this);
      this.database.exec('COMMIT');
      return result;
    } catch (error) {
      this.database.exec('ROLLBACK');
      throw error;
    }
  }
}

function safeJsonParse(raw, fallback = []) {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function formatUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone,
    role: row.role,
    avatarUrl: row.avatar_url || '',
    createdAt: row.created_at
  };
}

export function formatPackage(row) {
  if (!row) return null;
  const images = safeJsonParse(row.images, row.image ? [row.image] : []);
  return {
    _id: row.id,
    id: row.id,
    packageName: row.package_name,
    destination: row.destination,
    location: row.location,
    description: row.description,
    pricePerPerson: Number(row.price_per_person),
    duration: row.duration,
    availableDates: safeJsonParse(row.available_dates, []),
    image: row.image || images[0] || '',
    images,
    inclusions: safeJsonParse(row.inclusions, []),
    exclusions: safeJsonParse(row.exclusions, []),
    highlights: safeJsonParse(row.highlights, []),
    availableSeats: Number(row.available_seats),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

export function formatBooking(row) {
  if (!row) return null;
  const booking = {
    id: row.id,
    bookingReference: row.booking_reference,
    userId: row.user_id,
    packageId: row.package_id,
    customerName: row.customer_name,
    customerEmail: row.customer_email,
    customerPhone: row.customer_phone,
    destination: row.destination,
    packageName: row.package_name,
    travelDate: row.travel_date,
    travellers: Number(row.travellers),
    specialRequests: row.special_requests || '',
    totalPrice: Number(row.total_price),
    status: row.status,
    paymentStatus: row.payment_status || 'Unpaid',
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };

  if (row.invoice_id !== undefined) {
    booking.invoiceId = row.invoice_id || null;
  }
  if (row.invoice_number !== undefined) {
    booking.invoiceNumber = row.invoice_number || null;
  }
  if (row.package_duration !== undefined) {
    booking.packageDuration = row.package_duration || '';
  }
  if (row.package_location !== undefined) {
    booking.packageLocation = row.package_location || '';
  }
  if (row.package_image !== undefined) {
    booking.packageImage = row.package_image || '';
  }
  if (row.package_inclusions !== undefined) {
    booking.packageInclusions = safeJsonParse(row.package_inclusions, []);
  }

  return booking;
}

async function seedDatabase(db) {
  const userCount = (await db.prepare('SELECT COUNT(*) AS count FROM users').get()).count;
  if (userCount === 0) {
    const insertUser = db.prepare(`
      INSERT OR IGNORE INTO users (id, full_name, email, phone, password_hash, role, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    const seedUsers = [
    [
    'usr_admin_1',
    'Vikram Malhotra',
    process.env.TRAVELEASE_ADMIN_EMAIL || 'admin@travelease.com',
    '+91 98765 00001',
    hashPassword(process.env.TRAVELEASE_ADMIN_PASSWORD || 'Admin@123'),
    'admin',
    '2026-01-10T09:00:00.000Z'],

    [
    'usr_cust_1',
    'Aarav Sharma',
    'aarav.sharma@example.com',
    '+91 98401 11223',
    hashPassword('Travel@123'),
    'customer',
    '2026-02-14T10:15:00.000Z'],

    [
    'usr_cust_2',
    'Priya Nair',
    'priya.nair@example.com',
    '+91 97902 33445',
    hashPassword('Travel@123'),
    'customer',
    '2026-03-02T14:30:00.000Z'],

    [
    'usr_cust_3',
    'Rohan Kapoor',
    'rohan.kapoor@example.com',
    '+91 98112 55667',
    hashPassword('Travel@123'),
    'customer',
    '2026-03-18T11:45:00.000Z'],

    [
    'usr_cust_4',
    'Meera Krishnan',
    'meera.krishnan@example.com',
    '+91 94440 77889',
    hashPassword('Travel@123'),
    'customer',
    '2026-04-05T16:20:00.000Z'],

    [
    'usr_cust_5',
    'Kabir Verma',
    'kabir.verma@example.com',
    '+91 99100 99001',
    hashPassword('Travel@123'),
    'customer',
    '2026-05-01T08:50:00.000Z']];



    for (const user of seedUsers) {
      await insertUser.run(...user);
    }
  }

  const pkgCount = (await db.prepare('SELECT COUNT(*) AS count FROM packages').get()).count;
  if (pkgCount === 0) {
    const now = '2026-01-15T10:00:00.000Z';
    const insertPkg = db.prepare(`
      INSERT OR IGNORE INTO packages (
        id, package_name, destination, location, description, price_per_person,
        duration, available_dates, image, images, inclusions, exclusions,
        highlights, available_seats, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const seedPackages = [
    [
    'ooty-mist-escape',
    'Ooty Misty Hills Retreat',
    'Ooty',
    'Tamil Nadu, India',
    'Tea estates, Nilgiri Mountain Railway, and serene botanical gardens in the Queen of Hill Stations.',
    249,
    '3 Days / 2 Nights',
    JSON.stringify(['2026-12-18', '2026-12-24', '2027-01-08', '2027-01-22']),
    'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=900&q=80',
    JSON.stringify([
    'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=900&q=80']
    ),
    JSON.stringify([
    'Boutique hill-view hotel stay',
    'Daily breakfast & dinner',
    'Nilgiri Mountain Toy Train tickets',
    'Private AC cab sightseeing']
    ),
    JSON.stringify([
    'Airfare or train travel to Coimbatore',
    'Personal expenses & camera fees',
    'Adventure boating add-ons']
    ),
    JSON.stringify([
    'Nilgiri Toy Train Ride',
    'Doddabetta Peak Sunrise',
    'Ooty Lake Boating',
    'Tea Factory Tour']
    ),
    18,
    now,
    now],

    [
    'kodaikanal-pine-valley',
    'Kodaikanal Pine & Lake Escape',
    'Kodaikanal',
    'Tamil Nadu, India',
    'Misty pine forests, Coaker’s Walk, and tranquil lakeside cycling in the Princess of Hill Stations.',
    269,
    '3 Days / 2 Nights',
    JSON.stringify(['2026-12-20', '2027-01-03', '2027-01-17', '2027-02-07']),
    'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=900&q=80',
    JSON.stringify([
    'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=900&q=80']
    ),
    JSON.stringify([
    'Lakeside cottage accommodation',
    'Complimentary breakfast',
    'Guided Pine Forest & Pillar Rocks tour',
    'Bicycle rental at Kodai Lake']
    ),
    JSON.stringify([
    'Intercity transfers from Madurai',
    'Lunch & evening snacks',
    'Travel insurance']
    ),
    JSON.stringify([
    'Coaker’s Walk & Pillar Rocks',
    'Kodai Lake Boating',
    'Pine Forest Trail',
    'Guna Caves Visit']
    ),
    14,
    now,
    now],

    [
    'goa-coastal-vibes',
    'Goa Sun, Sand & Nightlife',
    'Goa',
    'Goa, India',
    'Golden beaches, Portuguese heritage forts, water sports, and vibrant sunset beach shacks.',
    329,
    '4 Days / 3 Nights',
    JSON.stringify(['2026-12-22', '2026-12-29', '2027-01-12', '2027-01-26']),
    'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=900&q=80',
    JSON.stringify([
    'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=900&q=80']
    ),
    JSON.stringify([
    'Beachfront resort stay (3 nights)',
    'Airport pickup & drop-off',
    'Mandovi sunset river cruise',
    'North & South Goa guided tour']
    ),
    JSON.stringify([
    'Flight tickets',
    'Water sports combo fees',
    'Meals not listed in itinerary']
    ),
    JSON.stringify([
    'North & South Goa Beaches',
    'Aguada Fort Sunset',
    'Mandovi River Cruise',
    'Water Sports Combo']
    ),
    22,
    now,
    now],

    [
    'kerala-backwaters',
    'Kerala Backwaters & Munnar Bliss',
    'Kerala',
    'Kerala, India',
    'Private Alleppey houseboat cruise, lush Munnar tea gardens, and tranquil coconut lagoons.',
    449,
    '5 Days / 4 Nights',
    JSON.stringify(['2026-12-21', '2027-01-05', '2027-01-19', '2027-02-02']),
    'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=900&q=80',
    JSON.stringify([
    'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=900&q=80']
    ),
    JSON.stringify([
    '3 nights resort in Munnar & Thekkady',
    '1 night private Alleppey houseboat with all meals',
    'Chauffeur-driven AC vehicle',
    'Kathakali cultural evening pass']
    ),
    JSON.stringify([
    'Airfare to Kochi',
    'Periyar boat safari entry',
    'Tips & personal expenses']
    ),
    JSON.stringify([
    'Alleppey Houseboat Stay',
    'Munnar Tea Plantations',
    'Kathakali Cultural Show',
    'Periyar Wildlife Safari']
    ),
    12,
    now,
    now],

    [
    'manali-snow-peaks',
    'Manali Snow & Solang Adventure',
    'Manali',
    'Himachal Pradesh, India',
    'Snow-clad Himalayan peaks, Solang Valley paragliding, and cozy riverside cafes in Old Manali.',
    379,
    '5 Days / 4 Nights',
    JSON.stringify(['2026-12-25', '2027-01-10', '2027-01-24', '2027-02-14']),
    'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=900&q=80',
    JSON.stringify([
    'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=900&q=80']
    ),
    JSON.stringify([
    'Alpine cedar resort stay (4 nights)',
    'Daily breakfast & bonfire dinner',
    'Solang Valley & Atal Tunnel excursion',
    'Volvo transfers from Chandigarh']
    ),
    JSON.stringify([
    'Paragliding & skiing equipment fees',
    'Rohtang permit surcharge',
    'Winter gear rental']
    ),
    JSON.stringify([
    'Solang Valley Snow Activities',
    'Atal Tunnel & Rohtang Pass',
    'Hadimba Devi Temple',
    'Old Manali Cafe Walk']
    ),
    16,
    now,
    now],

    [
    'jaipur-royal-heritage',
    'Jaipur Royal Forts & Palaces',
    'Jaipur',
    'Rajasthan, India',
    'Majestic Amber Fort, Hawa Mahal, vibrant bazaars, and authentic Rajasthani royal hospitality.',
    349,
    '4 Days / 3 Nights',
    JSON.stringify(['2026-12-19', '2027-01-02', '2027-01-16', '2027-02-06']),
    'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=900&q=80',
    JSON.stringify([
    'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=900&q=80']
    ),
    JSON.stringify([
    'Heritage haveli stay (3 nights)',
    'Daily royal breakfast',
    'Chokhi Dhani traditional dinner',
    'Licensed heritage city guide & cab']
    ),
    JSON.stringify([
    'Monument entry tickets',
    'Elephant/jeep ride at Amber Fort',
    'Flights or rail tickets']
    ),
    JSON.stringify([
    'Amber Fort & Jal Mahal',
    'Hawa Mahal & City Palace',
    'Chokhi Dhani Dinner',
    'Johari Bazaar Shopping']
    ),
    20,
    now,
    now]];



    for (const pkg of seedPackages) {
      await insertPkg.run(...pkg);
    }
  }

  const bookingCount = (await db.prepare('SELECT COUNT(*) AS count FROM bookings').get()).count;
  if (bookingCount === 0) {
    const insertBooking = db.prepare(`
      INSERT OR IGNORE INTO bookings (
        id, booking_reference, user_id, package_id, customer_name, customer_email,
        customer_phone, destination, package_name, travel_date, travellers,
        special_requests, total_price, status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const seedBookings = [
    [
    'bkg_1001',
    'TE-482910',
    'usr_cust_1',
    'kerala-backwaters',
    'Aarav Sharma',
    'aarav.sharma@example.com',
    '+91 98401 11223',
    'Kerala',
    'Kerala Backwaters & Munnar Bliss',
    '2026-12-21',
    2,
    'Vegetarian meals on the houseboat please.',
    898,
    'Confirmed',
    '2026-12-01T09:30:00.000Z',
    '2026-12-01T11:00:00.000Z'],

    [
    'bkg_1002',
    'TE-519302',
    'usr_cust_2',
    'ooty-mist-escape',
    'Priya Nair',
    'priya.nair@example.com',
    '+91 97902 33445',
    'Ooty',
    'Ooty Misty Hills Retreat',
    '2026-12-24',
    4,
    'Adjacent rooms requested for family.',
    996,
    'Pending',
    '2026-12-05T14:15:00.000Z',
    '2026-12-05T14:15:00.000Z'],

    [
    'bkg_1003',
    'TE-637418',
    'usr_cust_3',
    'manali-snow-peaks',
    'Rohan Kapoor',
    'rohan.kapoor@example.com',
    '+91 98112 55667',
    'Manali',
    'Manali Snow & Solang Adventure',
    '2026-12-25',
    3,
    'Include Solang Valley paragliding slot.',
    1137,
    'Confirmed',
    '2026-12-06T16:40:00.000Z',
    '2026-12-07T09:10:00.000Z'],

    [
    'bkg_1004',
    'TE-704921',
    'usr_cust_4',
    'jaipur-royal-heritage',
    'Meera Krishnan',
    'meera.krishnan@example.com',
    '+91 94440 77889',
    'Jaipur',
    'Jaipur Royal Forts & Palaces',
    '2027-01-02',
    2,
    'Early check-in if available.',
    698,
    'Pending',
    '2026-12-08T11:20:00.000Z',
    '2026-12-08T11:20:00.000Z'],

    [
    'bkg_1005',
    'TE-819204',
    'usr_cust_1',
    'goa-coastal-vibes',
    'Aarav Sharma',
    'aarav.sharma@example.com',
    '+91 98401 11223',
    'Goa',
    'Goa Sun, Sand & Nightlife',
    '2027-01-12',
    2,
    'Sea-facing room upgrade.',
    658,
    'Pending',
    '2026-12-09T18:05:00.000Z',
    '2026-12-09T18:05:00.000Z'],

    [
    'bkg_1006',
    'TE-920145',
    'usr_cust_5',
    'kodaikanal-pine-valley',
    'Kabir Verma',
    'kabir.verma@example.com',
    '+91 99100 99001',
    'Kodaikanal',
    'Kodaikanal Pine & Lake Escape',
    '2026-12-20',
    2,
    'Need airport pickup from Madurai.',
    538,
    'Cancelled',
    '2026-12-03T12:00:00.000Z',
    '2026-12-04T15:30:00.000Z'],

    [
    'bkg_1007',
    'TE-338192',
    'usr_cust_2',
    'jaipur-royal-heritage',
    'Priya Nair',
    'priya.nair@example.com',
    '+91 97902 33445',
    'Jaipur',
    'Jaipur Royal Forts & Palaces',
    '2027-01-16',
    1,
    'Solo photography tour.',
    349,
    'Confirmed',
    '2026-12-10T08:45:00.000Z',
    '2026-12-10T10:15:00.000Z'],

    [
    'bkg_1008',
    'TE-249011',
    'usr_cust_3',
    'goa-coastal-vibes',
    'Rohan Kapoor',
    'rohan.kapoor@example.com',
    '+91 98112 55667',
    'Goa',
    'Goa Sun, Sand & Nightlife',
    '2026-12-29',
    4,
    'New Year Eve cruise seats.',
    1316,
    'Confirmed',
    '2026-12-11T13:25:00.000Z',
    '2026-12-11T14:00:00.000Z'],

    [
    'bkg_1009',
    'TE-194820',
    'usr_cust_1',
    'ooty-mist-escape',
    'Aarav Sharma',
    'aarav.sharma@example.com',
    '+91 98401 11223',
    'Ooty',
    'Ooty Misty Hills Retreat',
    '2026-10-15',
    2,
    'Window seats on the Nilgiri Toy Train.',
    498,
    'Completed',
    '2026-09-28T10:10:00.000Z',
    '2026-10-18T17:30:00.000Z'],

    [
    'bkg_1010',
    'TE-276540',
    'usr_cust_1',
    'jaipur-royal-heritage',
    'Aarav Sharma',
    'aarav.sharma@example.com',
    '+91 98401 11223',
    'Jaipur',
    'Jaipur Royal Forts & Palaces',
    '2026-11-20',
    1,
    'Rescheduled due to work travel.',
    349,
    'Cancelled',
    '2026-11-01T08:20:00.000Z',
    '2026-11-05T12:40:00.000Z']];



    for (const booking of seedBookings) {
      await insertBooking.run(...booking);
    }
  }

  await seedPaymentData(db);
}

async function seedPaymentData(db) {
  const paymentCount = (await db.prepare('SELECT COUNT(*) AS count FROM payments').get()).count;
  if (paymentCount > 0) return;

  const seedSpecs = [
  {
    bookingId: 'bkg_1001',
    paymentId: 'pay_seed1001',
    transactionId: 'TXN-TE-482910',
    gatewayOrderId: 'ORD-SEED1001',
    gatewayPaymentId: 'GW-SEED1001',
    invoiceId: 'inv_seed1001',
    invoiceNumber: 'INV-2026-482910',
    paymentMethod: 'Card (Sandbox)',
    paymentChannelLabel: 'Sandbox Test Card',
    status: 'Success',
    failureReason: '',
    paidAt: '2026-12-01T10:45:00.000Z'
  },
  {
    bookingId: 'bkg_1002',
    paymentId: 'pay_seed1002',
    transactionId: 'TXN-TE-519302',
    gatewayOrderId: 'ORD-SEED1002',
    gatewayPaymentId: 'GW-SEED1002',
    paymentMethod: 'UPI (Sandbox)',
    paymentChannelLabel: 'Sandbox UPI Transfer',
    status: 'Pending',
    failureReason: '',
    paidAt: '2026-12-05T14:20:00.000Z'
  },
  {
    bookingId: 'bkg_1003',
    paymentId: 'pay_seed1003',
    transactionId: 'TXN-TE-637418',
    gatewayOrderId: 'ORD-SEED1003',
    gatewayPaymentId: 'GW-SEED1003',
    invoiceId: 'inv_seed1003',
    invoiceNumber: 'INV-2026-637418',
    paymentMethod: 'Net Banking (Sandbox)',
    paymentChannelLabel: 'Sandbox Net Banking',
    status: 'Success',
    failureReason: '',
    paidAt: '2026-12-07T09:05:00.000Z'
  },
  {
    bookingId: 'bkg_1004',
    paymentId: 'pay_seed1004',
    transactionId: 'TXN-TE-704921',
    gatewayOrderId: 'ORD-SEED1004',
    gatewayPaymentId: 'GW-SEED1004',
    paymentMethod: 'Card (Sandbox)',
    paymentChannelLabel: 'Sandbox Test Card',
    status: 'Failed',
    failureReason: 'Sandbox authorization declined due to simulated bank timeout.',
    paidAt: '2026-12-08T11:25:00.000Z'
  },
  {
    bookingId: 'bkg_1007',
    paymentId: 'pay_seed1007',
    transactionId: 'TXN-TE-338192',
    gatewayOrderId: 'ORD-SEED1007',
    gatewayPaymentId: 'GW-SEED1007',
    invoiceId: 'inv_seed1007',
    invoiceNumber: 'INV-2026-338192',
    paymentMethod: 'Wallet (Sandbox)',
    paymentChannelLabel: 'Sandbox Travel Wallet',
    status: 'Success',
    failureReason: '',
    paidAt: '2026-12-10T10:10:00.000Z'
  },
  {
    bookingId: 'bkg_1008',
    paymentId: 'pay_seed1008',
    transactionId: 'TXN-TE-249011',
    gatewayOrderId: 'ORD-SEED1008',
    gatewayPaymentId: 'GW-SEED1008',
    invoiceId: 'inv_seed1008',
    invoiceNumber: 'INV-2026-249011',
    paymentMethod: 'UPI (Sandbox)',
    paymentChannelLabel: 'Sandbox UPI Transfer',
    status: 'Success',
    failureReason: '',
    paidAt: '2026-12-11T13:55:00.000Z'
  },
  {
    bookingId: 'bkg_1009',
    paymentId: 'pay_seed1009',
    transactionId: 'TXN-TE-194820',
    gatewayOrderId: 'ORD-SEED1009',
    gatewayPaymentId: 'GW-SEED1009',
    invoiceId: 'inv_seed1009',
    invoiceNumber: 'INV-2026-194820',
    paymentMethod: 'Card (Sandbox)',
    paymentChannelLabel: 'Sandbox Test Card',
    status: 'Success',
    failureReason: '',
    paidAt: '2026-09-28T10:25:00.000Z'
  }];


  const getBookingStmt = db.prepare('SELECT * FROM bookings WHERE id = ?');
  const insertPaymentStmt = db.prepare(`
    INSERT OR IGNORE INTO payments (
      id, transaction_id, gateway_order_id, gateway_payment_id, booking_id, user_id,
      customer_name, customer_email, amount, currency, payment_method, payment_channel_label,
      status, failure_reason, gateway_mode, verification_signature, verified_at, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'USD', ?, ?, ?, ?, 'sandbox', 'seeded-verified', ?, ?, ?)
  `);
  const insertInvoiceStmt = db.prepare(`
    INSERT OR IGNORE INTO invoices (
      id, invoice_number, payment_id, booking_id, booking_reference, user_id,
      customer_name, customer_email, customer_phone, destination, package_name,
      travel_date, travellers, amount, currency, payment_method, transaction_id,
      payment_status, payment_date, issued_at, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'USD', ?, ?, 'Paid', ?, ?, ?)
  `);
  const updateBookingPayStatusStmt = db.prepare(
    'UPDATE bookings SET payment_status = ? WHERE id = ?'
  );

  for (const spec of seedSpecs) {
    const b = await getBookingStmt.get(spec.bookingId);
    if (!b) continue;

    await insertPaymentStmt.run(
      spec.paymentId,
      spec.transactionId,
      spec.gatewayOrderId,
      spec.gatewayPaymentId,
      b.id,
      b.user_id,
      b.customer_name,
      b.customer_email,
      Number(b.total_price),
      spec.paymentMethod,
      spec.paymentChannelLabel,
      spec.status,
      spec.failureReason,
      spec.status === 'Success' ? spec.paidAt : '',
      spec.paidAt,
      spec.paidAt
    );

    if (spec.status === 'Success' && spec.invoiceId) {
      await insertInvoiceStmt.run(
        spec.invoiceId,
        spec.invoiceNumber,
        spec.paymentId,
        b.id,
        b.booking_reference,
        b.user_id,
        b.customer_name,
        b.customer_email,
        b.customer_phone,
        b.destination,
        b.package_name,
        b.travel_date,
        b.travellers,
        Number(b.total_price),
        spec.paymentMethod,
        spec.transactionId,
        spec.paidAt,
        spec.paidAt,
        spec.paidAt
      );
      await updateBookingPayStatusStmt.run('Paid', b.id);
    } else if (spec.status === 'Pending') {
      await updateBookingPayStatusStmt.run('Pending', b.id);
    } else if (spec.status === 'Failed') {
      await updateBookingPayStatusStmt.run('Failed', b.id);
    }
  }
}

export function getDb() {
  if (!dbInitPromise) {
    dbInitPromise = (async () => {
      const remoteUrl = process.env.TURSO_DATABASE_URL;
      let db;
      if (remoteUrl) {
        if (!process.env.TURSO_AUTH_TOKEN) {
          throw new Error('TURSO_AUTH_TOKEN is required when TURSO_DATABASE_URL is configured.');
        }
        if (!process.env.TRAVELEASE_ADMIN_PASSWORD) {
          throw new Error('TRAVELEASE_ADMIN_PASSWORD must be configured before initializing the hosted database.');
        }
        db = new LibSqlDatabase(createClient({ url: remoteUrl, authToken: process.env.TURSO_AUTH_TOKEN }));
        await db.exec('PRAGMA foreign_keys = ON;');
      } else {
        if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
        const sqlite = new DatabaseSync(DB_PATH);
        sqlite.exec('PRAGMA foreign_keys = ON;');
        sqlite.exec('PRAGMA journal_mode = WAL;');
        db = new LocalSqliteDatabase(sqlite);
      }

      await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'customer',
      avatar_url TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS packages (
      id TEXT PRIMARY KEY,
      package_name TEXT NOT NULL,
      destination TEXT NOT NULL,
      location TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL,
      price_per_person REAL NOT NULL,
      duration TEXT NOT NULL,
      available_dates TEXT NOT NULL DEFAULT '[]',
      image TEXT NOT NULL DEFAULT '',
      images TEXT NOT NULL DEFAULT '[]',
      inclusions TEXT NOT NULL DEFAULT '[]',
      exclusions TEXT NOT NULL DEFAULT '[]',
      highlights TEXT NOT NULL DEFAULT '[]',
      available_seats INTEGER NOT NULL DEFAULT 20,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id TEXT PRIMARY KEY,
      booking_reference TEXT NOT NULL UNIQUE,
      user_id TEXT NULL REFERENCES users(id) ON DELETE SET NULL,
      package_id TEXT NULL REFERENCES packages(id) ON DELETE SET NULL,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      destination TEXT NOT NULL,
      package_name TEXT NOT NULL,
      travel_date TEXT NOT NULL,
      travellers INTEGER NOT NULL,
      special_requests TEXT NOT NULL DEFAULT '',
      total_price REAL NOT NULL,
      status TEXT NOT NULL DEFAULT 'Pending',
      payment_status TEXT NOT NULL DEFAULT 'Unpaid',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS payments (
      id TEXT PRIMARY KEY,
      transaction_id TEXT NOT NULL UNIQUE,
      gateway_order_id TEXT NOT NULL UNIQUE,
      gateway_payment_id TEXT NOT NULL DEFAULT '',
      booking_id TEXT NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
      user_id TEXT NULL REFERENCES users(id) ON DELETE SET NULL,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      amount REAL NOT NULL,
      currency TEXT NOT NULL DEFAULT 'USD',
      payment_method TEXT NOT NULL,
      payment_channel_label TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'Pending',
      failure_reason TEXT NOT NULL DEFAULT '',
      gateway_mode TEXT NOT NULL DEFAULT 'sandbox',
      verification_signature TEXT NOT NULL,
      verified_at TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS invoices (
      id TEXT PRIMARY KEY,
      invoice_number TEXT NOT NULL UNIQUE,
      payment_id TEXT NOT NULL UNIQUE REFERENCES payments(id) ON DELETE CASCADE,
      booking_id TEXT NOT NULL UNIQUE REFERENCES bookings(id) ON DELETE CASCADE,
      booking_reference TEXT NOT NULL,
      user_id TEXT NULL REFERENCES users(id) ON DELETE SET NULL,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      destination TEXT NOT NULL,
      package_name TEXT NOT NULL,
      travel_date TEXT NOT NULL,
      travellers INTEGER NOT NULL,
      amount REAL NOT NULL,
      currency TEXT NOT NULL DEFAULT 'USD',
      payment_method TEXT NOT NULL,
      transaction_id TEXT NOT NULL,
      payment_status TEXT NOT NULL DEFAULT 'Paid',
      payment_date TEXT NOT NULL,
      issued_at TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
      `);

      if (!remoteUrl) {
        const userColumns = await db.prepare('PRAGMA table_info(users)').all();
        if (!userColumns.some((col) => col.name === 'avatar_url')) {
          db.exec("ALTER TABLE users ADD COLUMN avatar_url TEXT NOT NULL DEFAULT '';");
        }
        const bookingColumns = await db.prepare('PRAGMA table_info(bookings)').all();
        if (!bookingColumns.some((col) => col.name === 'payment_status')) {
          db.exec("ALTER TABLE bookings ADD COLUMN payment_status TEXT NOT NULL DEFAULT 'Unpaid';");
        }
      }

      await seedDatabase(db);
      dbInstance = db;
      return dbInstance;
    })();
  }
  return dbInitPromise;
}
