
export interface Review {
  id: string;
  userName: string;
  rating: number;
  comment: string;
  date: string;
  isVerified: boolean;
  categories?: {
    turfQuality: number;
    lighting: number;
    cleanliness: number;
    safety: number;
  }
}

export interface PlayerStats {
  matchesPlayed: number;
  wins: number;
  goals: number;
  fitnessPoints: number;
  badges: { icon: string; name: string; color: string }[];
  preferredPosition: string;
  skillLevel: 'Beginner' | 'Casual' | 'Competitive' | 'Pro';
}

export interface RewardPoints {
  currentBalance: number;
  lifetimeEarned: number;
  nextTierProgress: number;
}

export interface Subscription {
  id: string;
  name: string;
  price: number;
  duration: string;
  benefits: string[];
  icon: string;
}

export interface ChatMessage {
  id: string;
  senderName: string;
  senderAvatar: string;
  text: string;
  time: string;
  isSystem?: boolean;
}

export interface Team {
  id: string;
  name: string;
  logo: string;
  memberCount: number;
  winRate: number;
  recentForm: ('W' | 'L' | 'D')[];
}

export interface SocialPost {
  id: string;
  author: string;
  authorImage: string;
  content: string;
  image?: string;
  likes: number;
  comments: number;
  time: string;
  turfName?: string;
  isRecruiting?: boolean;
  spotsOpen?: number;
}

export interface Tournament {
  id: string;
  title: string;
  prizePool: string;
  entryFee: number;
  teamsJoined: number;
  maxTeams: number;
  date: string;
  status: 'Registration' | 'In Progress' | 'Finished';
}

export interface WeatherData {
  condition: 'Sunny' | 'Cloudy' | 'Rainy' | 'Clear';
  temp: number;
  warning?: string;
}

export interface Turf {
  id: string;
  name: string;
  location: string;
  region: string;
  pricePerHour: number;
  rating: number;
  image: string;
  amenities: string[];
  slots: TimeSlot[];
  basePrice?: number;
  lat: number;
  lng: number;
  sports: string[];
  distance?: number;
  reviews?: Review[];
  rules?: string[];
  demandLevel: 'Low' | 'Medium' | 'High';
  weather?: WeatherData;
  peakPrice?: number;
}

export interface TimeSlot {
  time: string;
  status: 'available' | 'filling-fast' | 'booked';
  isPeak?: boolean;
}

export interface AddOn {
  id: string;
  name: string;
  price: number;
  icon: string;
  quantity?: number;
}

export interface OpenGame {
  id: string;
  turfId: string;
  turfName: string;
  hostName: string;
  hostRating: number;
  time: string;
  date: string;
  playersJoined: number;
  totalCapacity: number;
  skillLevel: 'Beginner' | 'Casual' | 'Competitive' | 'Pro';
  sport: string;
  isPrivate: boolean;
}

export interface Booking {
  id: string;
  turfId: string;
  turfName: string;
  time: string;
  date: string;
  amount: number;
  status: 'pending' | 'confirmed' | 'refunded';
  isSplit?: boolean;
  addOns?: string[];
}
