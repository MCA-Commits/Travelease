import { apiRequest } from './apiClient';

export const TOUR_PACKAGES = [
  {
    _id: 'ooty-mist-escape',
    destination: 'Ooty',
    packageName: 'Ooty Misty Hills Retreat',
    location: 'Tamil Nadu, India',
    duration: '3 Days / 2 Nights',
    pricePerPerson: 249,
    image: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=900&q=80',
    description: 'Tea estates, Nilgiri Mountain Railway, and serene botanical gardens in the Queen of Hill Stations.',
    highlights: ['Nilgiri Toy Train Ride', 'Doddabetta Peak Sunrise', 'Ooty Lake Boating', 'Tea Factory Tour'],
    availableSeats: 18,
  },
  {
    _id: 'kodaikanal-pine-valley',
    destination: 'Kodaikanal',
    packageName: 'Kodaikanal Pine & Lake Escape',
    location: 'Tamil Nadu, India',
    duration: '3 Days / 2 Nights',
    pricePerPerson: 269,
    image: 'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=900&q=80',
    description: 'Misty pine forests, Coaker’s Walk, and tranquil lakeside cycling in the Princess of Hill Stations.',
    highlights: ['Coaker’s Walk & Pillar Rocks', 'Kodai Lake Boating', 'Pine Forest Trail', 'Guna Caves Visit'],
    availableSeats: 14,
  },
  {
    _id: 'goa-coastal-vibes',
    destination: 'Goa',
    packageName: 'Goa Sun, Sand & Nightlife',
    location: 'Goa, India',
    duration: '4 Days / 3 Nights',
    pricePerPerson: 329,
    image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=900&q=80',
    description: 'Golden beaches, Portuguese heritage forts, water sports, and vibrant sunset beach shacks.',
    highlights: ['North & South Goa Beaches', 'Aguada Fort Sunset', 'Mandovi River Cruise', 'Water Sports Combo'],
    availableSeats: 22,
  },
  {
    _id: 'kerala-backwaters',
    destination: 'Kerala',
    packageName: 'Kerala Backwaters & Munnar Bliss',
    location: 'Kerala, India',
    duration: '5 Days / 4 Nights',
    pricePerPerson: 449,
    image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=900&q=80',
    description: 'Private Alleppey houseboat cruise, lush Munnar tea gardens, and tranquil coconut lagoons.',
    highlights: ['Alleppey Houseboat Stay', 'Munnar Tea Plantations', 'Kathakali Cultural Show', 'Periyar Wildlife Safari'],
    availableSeats: 12,
  },
  {
    _id: 'manali-snow-peaks',
    destination: 'Manali',
    packageName: 'Manali Snow & Solang Adventure',
    location: 'Himachal Pradesh, India',
    duration: '5 Days / 4 Nights',
    pricePerPerson: 379,
    image: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=900&q=80',
    description: 'Snow-clad Himalayan peaks, Solang Valley paragliding, and cozy riverside cafes in Old Manali.',
    highlights: ['Solang Valley Snow Activities', 'Atal Tunnel & Rohtang Pass', 'Hadimba Devi Temple', 'Old Manali Cafe Walk'],
    availableSeats: 16,
  },
  {
    _id: 'jaipur-royal-heritage',
    destination: 'Jaipur',
    packageName: 'Jaipur Royal Forts & Palaces',
    location: 'Rajasthan, India',
    duration: '4 Days / 3 Nights',
    pricePerPerson: 349,
    image: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=900&q=80',
    description: 'Majestic Amber Fort, Hawa Mahal, vibrant bazaars, and authentic Rajasthani royal hospitality.',
    highlights: ['Amber Fort & Jal Mahal', 'Hawa Mahal & City Palace', 'Chokhi Dhani Dinner', 'Johari Bazaar Shopping'],
    availableSeats: 20,
  },
];

export const bookingService = {
  getPackages: async () => {
    try {
      const data = await apiRequest('/packages');
      if (Array.isArray(data?.packages) && data.packages.length > 0) {
        return data.packages;
      }
      return TOUR_PACKAGES;
    } catch {
      return TOUR_PACKAGES;
    }
  },

  create: async (bookingPayload) => {
    try {
      const saved = await apiRequest('/bookings', {
        method: 'POST',
        body: bookingPayload,
      });
      return { ...saved, isDemo: false };
    } catch (error) {
      if (error.status && error.status >= 400 && error.status < 500) {
        throw error;
      }
      const randomId = Math.floor(100000 + Math.random() * 900000);
      return {
        bookingReference: `TE-${randomId}`,
        customerName: bookingPayload.customerName,
        customerEmail: bookingPayload.customerEmail,
        customerPhone: bookingPayload.customerPhone,
        destination: bookingPayload.destination,
        packageName: bookingPayload.packageName,
        travelDate: bookingPayload.travelDate,
        travellers: bookingPayload.travellers,
        specialRequests: bookingPayload.specialRequests,
        totalPrice: bookingPayload.totalPrice,
        status: 'Pending',
        isDemo: true,
      };
    }
  },
};
