import type { Timestamp } from 'firebase/firestore';

export type UserRole = 'admin' | 'artisan' | 'customer';
export type AccountStatus = 'active' | 'suspended';
export type ApprovalStatus = 'pending' | 'approved' | 'rejected' | 'suspended';
export type AvailabilityStatus = 'available' | 'busy' | 'unavailable';
export type ReviewStatus = 'visible' | 'hidden' | 'flagged';
export type ReportStatus = 'open' | 'investigating' | 'resolved' | 'dismissed';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: Array<{
      providerId?: string | null;
      email?: string | null;
    }>;
  };
}

export interface UserProfile {
  uid: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  role: UserRole;
  profileImage?: string;
  accountStatus: AccountStatus;
  emailVerified?: boolean;
  approvalStatus?: ApprovalStatus;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface PendingRevision {
  fullName?: string;
  phoneNumber?: string;
  whatsappNumber?: string;
  email?: string;
  showEmailPublicly?: boolean;
  categoryId?: string;
  categoryName?: string;
  occupation?: string;
  additionalSkills?: string[];
  experienceYears?: number;
  description?: string;
  state?: string;
  lga?: string;
  city?: string;
  neighbourhood?: string;
  street?: string;
  submittedAtIso?: string;
}

export interface ArtisanProfile {
  artisanId: string;
  uid: string;
  fullName: string;
  phoneNumber: string;
  whatsappNumber: string;
  email?: string;
  showEmailPublicly?: boolean;
  profileImage?: string;
  categoryId: string;
  categoryName?: string;
  occupation: string;
  additionalSkills: string[];
  experienceYears: number;
  description: string;
  state: string;
  lga: string;
  city: string;
  neighbourhood: string;
  street?: string;
  portfolioImages: string[];
  availabilityStatus: AvailabilityStatus;
  approvalStatus: ApprovalStatus;
  rejectionReason?: string;
  suspensionReason?: string;
  profileViews?: number;
  contactClicks?: number;
  averageRating?: number;
  reviewCount?: number;
  hasPendingRevision?: boolean;
  pendingRevision?: PendingRevision;
  submittedAt: Timestamp;
  reviewedAt?: Timestamp;
  reviewedBy?: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface Category {
  categoryId: string;
  name: string;
  description: string;
  icon: string;
  image?: string;
  active: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface Review {
  reviewId: string;
  artisanId: string;
  artisanName?: string;
  customerId: string;
  customerName: string;
  rating: number;
  reviewText: string;
  status: ReviewStatus;
  createdAt: Timestamp;
}

export interface Report {
  reportId: string;
  artisanId: string;
  artisanName?: string;
  customerId: string;
  reason: string;
  description: string;
  status: ReportStatus;
  adminDecision?: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface SavedArtisan {
  savedId: string;
  customerId: string;
  artisanId: string;
  createdAt: Timestamp;
}

export interface FeaturedArtisan {
  featuredId: string;
  artisanId: string;
  startDate: Timestamp;
  endDate: Timestamp;
  active: boolean;
  createdAt: Timestamp;
}

export interface AppNotification {
  notificationId: string;
  userId: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: Timestamp;
}

export interface Announcement {
  announcementId: string;
  title: string;
  message: string;
  audience: 'all' | 'artisans' | 'customers';
  active: boolean;
  createdBy: string;
  createdAt: Timestamp;
}

export interface AuditLog {
  logId: string;
  action: string;
  targetType: string;
  targetId: string;
  actorUid: string;
  actorEmail?: string;
  reason?: string;
  createdAt: Timestamp;
}

export interface Booking {
  bookingId: string;
  customerId: string;
  artisanId: string;
  serviceDescription: string;
  preferredDate: Timestamp;
  location: string;
  status: 'requested' | 'accepted' | 'declined' | 'completed' | 'cancelled';
  createdAt: Timestamp;
}

export interface NigeriaLGA {
  name: string;
  cities: string[];
  neighbourhoods: string[];
}

export interface NigeriaStateData {
  name: string;
  active: boolean;
  lgas: NigeriaLGA[];
}

export const NIGERIA_LOCATIONS: NigeriaStateData[] = [
  {
    name: 'Rivers State',
    active: true,
    lgas: [
      {
        name: 'Abua/Odual',
        cities: ['Abua', 'Odual'],
        neighbourhoods: ['Abua Central', 'Emago', 'Ogbema', 'Okpeden'],
      },
      {
        name: 'Ahoada East',
        cities: ['Ahoada', 'Upata'],
        neighbourhoods: ['Ahoada Town', 'Edeoha', 'Ihubuluko', 'Odiabidi'],
      },
      {
        name: 'Ahoada West',
        cities: ['Akinima', 'Joinkrama'],
        neighbourhoods: ['Akinima', 'Joinkrama', 'Mbiama', 'Ogbogolo'],
      },
      {
        name: 'Akuku-Toru',
        cities: ['Abonnema'],
        neighbourhoods: ['Abonnema', 'Idama', 'Kula', 'Obonoma'],
      },
      {
        name: 'Andoni',
        cities: ['Ataba', 'Ngo'],
        neighbourhoods: ['Asarama', 'Ataba', 'Ngo', 'Unyeada'],
      },
      {
        name: 'Asari-Toru',
        cities: ['Buguma'],
        neighbourhoods: ['Abalama', 'Buguma', 'Ido', 'Tema'],
      },
      {
        name: 'Bonny',
        cities: ['Bonny', 'Finima'],
        neighbourhoods: ['Abalamabie', 'Bonny Town', 'Finima', 'Peterside'],
      },
      {
        name: 'Degema',
        cities: ['Bakana', 'Degema'],
        neighbourhoods: ['Bakana', 'Degema Town', 'Tombia', 'Usokun'],
      },
      {
        name: 'Eleme',
        cities: ['Akpajo', 'Ogale', 'Onne'],
        neighbourhoods: ['Akpajo', 'Aleto', 'Ebubu', 'Ogale', 'Onne'],
      },
      {
        name: 'Emohua',
        cities: ['Elele-Alimini', 'Emohua', 'Rumuji'],
        neighbourhoods: ['Emohua', 'Ibaa', 'Ndele', 'Ogbakiri', 'Rumuji'],
      },
      {
        name: 'Etche',
        cities: ['Chokocho', 'Igboh', 'Okehi'],
        neighbourhoods: ['Chokocho', 'Igboh', 'Okehi', 'Ulakwo', 'Umuechem'],
      },
      {
        name: 'Gokana',
        cities: ['Bodo', 'Kpor'],
        neighbourhoods: ['Bodo', 'Bomu', 'K-Dere', 'Kpor', 'Mogho'],
      },
      {
        name: 'Ikwerre',
        cities: ['Elele', 'Isiokpo', 'Omagwa'],
        neighbourhoods: ['Aluu', 'Elele', 'Igwuruta', 'Isiokpo', 'Omagwa', 'Omerelu'],
      },
      {
        name: 'Khana',
        cities: ['Bori', 'Kono'],
        neighbourhoods: ['Bane', 'Bori', 'Kono', 'Kpean', 'Taabaa'],
      },
      {
        name: 'Obio/Akpor',
        cities: ['Choba', 'Elelenwo', 'Port Harcourt', 'Rumuokoro', 'Woji'],
        neighbourhoods: [
          'Ada George',
          'Choba',
          'Elelenwo',
          'Eliozu',
          'Eneka',
          'Mgbuoba',
          'Rukpokwu',
          'Rumuepirikom',
          'Rumuigbo',
          'Rumuodumaya',
          'Rumuokoro',
          'Rumuola',
          'Woji',
        ],
      },
      {
        name: 'Ogba/Egbema/Ndoni',
        cities: ['Ebocha', 'Omoku'],
        neighbourhoods: ['Ebocha', 'Ndoni', 'Obagi', 'Obrikom', 'Omoku'],
      },
      {
        name: 'Ogu/Bolo',
        cities: ['Bolo', 'Ogu'],
        neighbourhoods: ['Bolo', 'Ele', 'Ogu', 'Wakama'],
      },
      {
        name: 'Okrika',
        cities: ['Okrika'],
        neighbourhoods: ['Abam-Ama', 'Ibaka', 'Ogoloma', 'Okrika Town'],
      },
      {
        name: 'Omuma',
        cities: ['Eberi'],
        neighbourhoods: ['Eberi', 'Ofeh', 'Ohim', 'Umuajuloke'],
      },
      {
        name: 'Opobo/Nkoro',
        cities: ['Nkoro', 'Opobo'],
        neighbourhoods: ['Kalaibiama', 'Nkoro', 'Opobo Town', 'Queenstown'],
      },
      {
        name: 'Oyigbo',
        cities: ['Afam', 'Oyigbo'],
        neighbourhoods: ['Afam', 'Asa', 'Kom-Kom', 'Obeakpu', 'Okoloma'],
      },
      {
        name: 'Port Harcourt',
        cities: ['Port Harcourt'],
        neighbourhoods: [
          'Borokiri',
          'D-Line',
          'Diobu',
          'GRA',
          'Rumuola',
          'Township',
          'Trans Amadi',
        ],
      },
      {
        name: 'Tai',
        cities: ['Nonwa', 'Saakpenwa'],
        neighbourhoods: ['Botem', 'Kira', 'Koroma', 'Nonwa', 'Saakpenwa'],
      },
    ],
  },
];

export const DEFAULT_CATEGORIES: Array<{
  categoryId: string;
  name: string;
  description: string;
  icon: string;
}> = [
  {
    categoryId: 'electrical-services',
    name: 'Electrical Services',
    description: 'House wiring, fault diagnosis, inverter & solar installation, and breaker maintenance.',
    icon: 'Zap',
  },
  {
    categoryId: 'plumbing',
    name: 'Plumbing',
    description: 'Pipe fitting, borehole connections, bathroom installations, and leak repairs.',
    icon: 'Droplets',
  },
  {
    categoryId: 'carpentry',
    name: 'Carpentry',
    description: 'Custom furniture, kitchen cabinets, doors, roofing woodwork, and interior finishing.',
    icon: 'Hammer',
  },
  {
    categoryId: 'building-and-construction',
    name: 'Building and Construction',
    description: 'Masonry, tiling, POP ceilings, plastering, structural renovations, and site work.',
    icon: 'HardHat',
  },
  {
    categoryId: 'painting',
    name: 'Painting',
    description: 'Interior & exterior house painting, wall screeding, textures, and decorative finishes.',
    icon: 'Paintbrush',
  },
  {
    categoryId: 'automobile-services',
    name: 'Automobile Services',
    description: 'Engine diagnostics, brake servicing, auto electricals, panel beating, and suspension.',
    icon: 'Car',
  },
  {
    categoryId: 'ac-and-refrigeration',
    name: 'AC and Refrigeration',
    description: 'Split-unit AC installation, gas refilling, compressor servicing, and cold-room repair.',
    icon: 'Wind',
  },
  {
    categoryId: 'cleaning-services',
    name: 'Cleaning Services',
    description: 'Residential deep cleaning, post-construction cleanup, office & upholstery care.',
    icon: 'Sparkles',
  },
  {
    categoryId: 'fashion-and-beauty',
    name: 'Fashion and Beauty',
    description: 'Bespoke tailoring, native & corporate attire, bridal styling, and hair care.',
    icon: 'Scissors',
  },
  {
    categoryId: 'welding',
    name: 'Welding',
    description: 'Steel gates, burglary proofs, railings, metal fabrication, and structural welding.',
    icon: 'Flame',
  },
  {
    categoryId: 'gardening',
    name: 'Gardening',
    description: 'Lawn care, landscaping, compound maintenance, tree trimming, and outdoor greenery.',
    icon: 'Sprout',
  },
  {
    categoryId: 'other-services',
    name: 'Other Services',
    description: 'Generator repairs, aluminium windows, CCTV installation, and specialised trades.',
    icon: 'Wrench',
  },
];
