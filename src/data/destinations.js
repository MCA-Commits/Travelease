import heroTravelImg from '../assets/images/hero-travel.jpg'
import ootyImg from '../assets/images/ooty.jpg'
import kodaikanalImg from '../assets/images/kodaikanal.jpg'
import goaImg from '../assets/images/goa.jpg'
import keralaImg from '../assets/images/kerala.jpg'
import manaliImg from '../assets/images/manali.jpg'
import jaipurImg from '../assets/images/jaipur.jpg'

export const HERO_IMAGE = heroTravelImg

export const DESTINATION_CATEGORIES = [
  'All',
  'Mountains',
  'Beaches',
  'Historical Places',
  'Adventure',
]

export const DESTINATIONS = [
  {
    id: 'ooty',
    name: 'Ooty',
    location: 'Tamil Nadu, India',
    category: 'Mountains',
    tags: ['Mountains', 'Adventure'],
    image: ootyImg,
    shortDescription:
      'Emerald tea gardens, mist-draped Nilgiri peaks, and heritage mountain rail journeys above the clouds.',
    fullDescription:
      'Known as the Queen of Hill Stations, Ooty enchants travelers with rolling carpets of emerald tea plantations, eucalyptus-scented trails, and the UNESCO-listed Nilgiri Mountain Railway winding through dramatic mountain tunnels and misty valleys.',
    bestTime: 'March – June & September – November',
    idealDuration: '3 – 4 Days',
    climate: 'Cool & Misty (10°C – 22°C)',
    highlights: [
      'Doddabetta Peak panoramic viewpoint',
      'Nilgiri Mountain Toy Train experience',
      'Lush Tea Museum & Rolling Tea Estates',
      'Pykara Waterfalls and serene Ooty Lake',
    ],
    popular: true,
  },
  {
    id: 'kodaikanal',
    name: 'Kodaikanal',
    location: 'Tamil Nadu, India',
    category: 'Mountains',
    tags: ['Mountains', 'Adventure'],
    image: kodaikanalImg,
    shortDescription:
      'Star-shaped misty lake, towering pine forests, and dramatic cliffside walks in the Palani Hills.',
    fullDescription:
      'Tucked high in the Palani Hills, Kodaikanal offers tranquil pine woods, cloud-kissed ridges, and breathtaking cliffside vistas. From morning walks along Coaker’s Walk to cycling beside the mirror-like Kodaikanal Lake, every moment feels timeless.',
    bestTime: 'April – June & September – October',
    idealDuration: '2 – 3 Days',
    climate: 'Crisp & Pleasant (11°C – 20°C)',
    highlights: [
      'Boating & cycling at Kodaikanal Lake',
      'Mist-covered Coaker’s Walk ridge trail',
      'Ancient Pine Forest & Pillar Rocks',
      'Dolphin’s Nose valley trek',
    ],
    popular: true,
  },
  {
    id: 'goa',
    name: 'Goa',
    location: 'Goa, India',
    category: 'Beaches',
    tags: ['Beaches', 'Historical Places', 'Adventure'],
    image: goaImg,
    shortDescription:
      'Sunlit golden coves, swaying palm bays, historic Portuguese forts, and vibrant coastal evenings.',
    fullDescription:
      'Goa effortlessly blends laid-back tropical shores with centuries-old heritage. Discover secluded crescent beaches like Cola and Palolem in the south, cliffside forts overlooking the Arabian Sea, and thrilling water sports along golden coastlines.',
    bestTime: 'November – February',
    idealDuration: '4 – 5 Days',
    climate: 'Tropical Coastal (22°C – 32°C)',
    highlights: [
      'Palolem & Cola Beach golden lagoons',
      'Chapora & Aguada historic coastal forts',
      'Old Goa Baroque churches & Latin Quarter',
      'Parasailing, kayaking & sunset cruises',
    ],
    popular: true,
  },
  {
    id: 'kerala',
    name: 'Kerala',
    location: 'Kerala, India',
    category: 'Beaches',
    tags: ['Beaches', 'Adventure'],
    image: keralaImg,
    shortDescription:
      'Palm-fringed emerald backwaters, traditional wooden houseboats, and sunlit coastal cliffs.',
    fullDescription:
      'Celebrated as God’s Own Country, Kerala weaves together tranquil backwater canals in Alleppey, misty spice hills, and dramatic red-cliff beaches at Varkala. Drift along mirror-calm waters in a handcrafted kettuvallam houseboat beneath swaying palms.',
    bestTime: 'September – March',
    idealDuration: '5 – 6 Days',
    climate: 'Warm Tropical (23°C – 31°C)',
    highlights: [
      'Alleppey backwater houseboat cruise',
      'Varkala cliffside Arabian Sea sunsets',
      'Kayaking through palm-lined village canals',
      'Munnar tea valleys & wildlife sanctuaries',
    ],
    popular: false,
  },
  {
    id: 'manali',
    name: 'Manali',
    location: 'Himachal Pradesh, India',
    category: 'Adventure',
    tags: ['Mountains', 'Adventure'],
    image: manaliImg,
    shortDescription:
      'Snow-crowned Himalayan peaks, rushing alpine rivers, and high-altitude adventure passes.',
    fullDescription:
      'Cradled in the Beas River valley, Manali is India’s premier alpine escape. Soar above Solang Valley on a paraglider, traverse the dramatic snow ridges of Rohtang Pass, and unwind beside cedar-lined mountain trails.',
    bestTime: 'March – June & December – February',
    idealDuration: '4 – 5 Days',
    climate: 'Alpine Crisp (-2°C – 20°C)',
    highlights: [
      'Solang Valley paragliding & skiing',
      'Rohtang Pass & Atal Tunnel snow vistas',
      'Beas River white-water rafting',
      'Old Manali cedar cafés & Hadimba Temple',
    ],
    popular: false,
  },
  {
    id: 'jaipur',
    name: 'Jaipur',
    location: 'Rajasthan, India',
    category: 'Historical Places',
    tags: ['Historical Places'],
    image: jaipurImg,
    shortDescription:
      'Majestic hilltop citadels, rose-tinted sandstone palaces, and royal Rajputana architectural splendor.',
    fullDescription:
      'The iconic Pink City of Jaipur dazzles with grand sandstone fortresses, intricate latticework palaces, and vibrant bazaars. Watch Amber Fort illuminate at dusk above Maota Lake and trace centuries of royal heritage across every courtyard.',
    bestTime: 'October – March',
    idealDuration: '3 – 4 Days',
    climate: 'Dry & Royal Warmth (12°C – 28°C)',
    highlights: [
      'Amber Fort ramparts & Sheesh Mahal',
      'Hawa Mahal (Palace of Winds) facade',
      'City Palace & Jantar Mantar observatory',
      'Sunset panorama from Nahargarh Fort',
    ],
    popular: false,
  },
]

