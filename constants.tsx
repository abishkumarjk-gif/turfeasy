
import { Turf, AddOn, OpenGame, Team, Tournament, Subscription, PlayerStats, RewardPoints, SocialPost } from './types';

export const PLAYER_STATS: PlayerStats = {
  matchesPlayed: 48,
  wins: 32,
  goals: 112,
  fitnessPoints: 1250,
  badges: [
    { icon: '🔥', name: 'Hot Streak', color: 'bg-orange-500' },
    { icon: '🛡️', name: 'Fair Play', color: 'bg-blue-500' },
    { icon: '👑', name: 'Top Scorer', color: 'bg-yellow-500' }
  ],
  preferredPosition: 'Forward',
  skillLevel: 'Competitive'
};

export const REWARDS: RewardPoints = {
  currentBalance: 450,
  lifetimeEarned: 2400,
  nextTierProgress: 65
};

export const SUBSCRIPTIONS: Subscription[] = [
  { id: 's1', name: 'Chennai Weekly Pass', price: 999, duration: '7 Days', icon: '🎫', benefits: ['1 Free Match', 'Priority Booking', '10% Gear Discount'] },
  { id: 's2', name: 'OMR Elite Monthly', price: 2999, duration: '30 Days', icon: '💎', benefits: ['4 Free Matches', 'VIP Lounge Access', 'Free Water & Bibs'] },
];

export const ADD_ONS: AddOn[] = [
  { id: 'a1', name: 'Bibs (Set of 10)', price: 100, icon: '🎽' },
  { id: 'a2', name: 'Pro Football', price: 150, icon: '⚽' },
  { id: 'a3', name: 'Badminton Racket', price: 120, icon: '🏸' },
  { id: 'a4', name: 'Energy Drink', price: 60, icon: '⚡' },
  { id: 'a5', name: 'Water Crate', price: 120, icon: '💧' },
];

export const TOURNAMENTS: Tournament[] = [
  { id: 'tm1', title: 'Chennai Super League', prizePool: '₹1,50,000', entryFee: 2500, teamsJoined: 12, maxTeams: 32, date: 'Nov 15', status: 'Registration' },
];

export const INITIAL_SOCIAL_POSTS: SocialPost[] = [
  {
    id: 'p1',
    author: 'Sanjay Kumar',
    authorImage: 'https://i.pravatar.cc/150?u=sanjay',
    content: 'What a game! The new turf quality is world-class. Scored a hat-trick today! ⚽🔥',
    image: 'https://images.unsplash.com/photo-1543326727-4a27f656d17d?q=80&w=800&auto=format&fit=crop',
    likes: 124,
    comments: 15,
    time: '2h ago',
    turfName: 'Kick Off Teynampet',
    isRecruiting: false
  },
  {
    id: 'p2',
    author: 'Priya Rajan',
    authorImage: 'https://i.pravatar.cc/150?u=priya',
    content: 'We need a wicket-keeper and a bowler for our match tonight! Division B rules. 🏏',
    likes: 45,
    comments: 28,
    time: '4h ago',
    turfName: 'Elite Arena Anna Nagar',
    isRecruiting: true,
    spotsOpen: 2
  },
  {
    id: 'p3',
    author: 'Vikram Seth',
    authorImage: 'https://i.pravatar.cc/150?u=vikram',
    content: 'Midnight badminton session. The lighting here is perfect for late night games.',
    image: 'https://images.unsplash.com/photo-1626224583764-847890e05851?q=80&w=800&auto=format&fit=crop',
    likes: 89,
    comments: 12,
    time: '6h ago',
    turfName: 'The Arena Adyar',
    isRecruiting: false
  }
];

export const OPEN_GAMES: OpenGame[] = [
  {
    id: 'og1',
    turfId: '1',
    turfName: 'Kick Off Teynampet',
    hostName: 'Arjun M.',
    hostRating: 4.8,
    time: '08:00 PM',
    date: 'Today',
    playersJoined: 8,
    totalCapacity: 12,
    skillLevel: 'Competitive',
    sport: 'Football',
    isPrivate: false
  },
  {
    id: 'og2',
    turfId: '3',
    turfName: 'Elite Arena Anna Nagar',
    hostName: 'Karthik S.',
    hostRating: 4.9,
    time: '07:00 PM',
    date: 'Tomorrow',
    playersJoined: 5,
    totalCapacity: 10,
    skillLevel: 'Casual',
    sport: 'Football',
    isPrivate: false
  }
];

export const INITIAL_TURFS: Turf[] = [
  {
    id: '1',
    name: 'Kick Off Teynampet',
    location: 'Teynampet, Chennai',
    region: 'Central Chennai',
    pricePerHour: 1200,
    peakPrice: 1500,
    rating: 4.8,
    image: 'https://images.unsplash.com/photo-1551958219-acbc608c6377?q=80&w=800&auto=format&fit=crop',
    amenities: ['FIFA Grade Turf', 'Floodlights', 'Changing Rooms'],
    sports: ['Football', 'Cricket'],
    lat: 13.0401,
    lng: 80.2452,
    demandLevel: 'High',
    weather: { condition: 'Clear', temp: 31 },
    reviews: [
      { id: 'r1', userName: 'Arjun Mehta', rating: 5, comment: 'Best turf in Chennai! Lighting is incredible.', date: '2 days ago', isVerified: true, categories: { turfQuality: 5, lighting: 5, cleanliness: 4, safety: 5 } }
    ],
    slots: [
      { time: '06:00 PM', status: 'available', isPeak: true },
      { time: '07:00 PM', status: 'booked' },
      { time: '08:00 PM', status: 'filling-fast', isPeak: true },
      { time: '09:00 PM', status: 'available' },
    ]
  },
  {
    id: '2',
    name: 'The Arena Adyar',
    location: 'Adyar, Chennai',
    region: 'South Chennai',
    pricePerHour: 1400,
    rating: 4.9,
    image: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?q=80&w=800&auto=format&fit=crop',
    amenities: ['Indoor Facility', 'Refreshments', 'Valet Parking'],
    sports: ['Football', 'Tennis'],
    lat: 13.0067,
    lng: 80.2575,
    demandLevel: 'Medium',
    slots: [
      { time: '05:00 PM', status: 'available' },
      { time: '06:00 PM', status: 'available' },
      { time: '07:00 PM', status: 'booked' },
    ]
  },
  {
    id: '3',
    name: 'Elite Arena Anna Nagar',
    location: 'Anna Nagar West, Chennai',
    region: 'North Chennai',
    pricePerHour: 1600,
    rating: 4.7,
    image: 'https://images.unsplash.com/photo-1529900748604-07564a03e7a6?q=80&w=800&auto=format&fit=crop',
    amenities: ['Dugouts', 'Live Streaming', 'Cafe'],
    sports: ['Football'],
    lat: 13.0850,
    lng: 80.2101,
    demandLevel: 'High',
    slots: [
      { time: '08:00 PM', status: 'filling-fast', isPeak: true },
      { time: '09:00 PM', status: 'available' },
    ]
  }
];

export const INITIAL_REGIONS = ['Central Chennai', 'South Chennai', 'North Chennai', 'OMR / ECR', 'Velachery', 'Anna Nagar'];
