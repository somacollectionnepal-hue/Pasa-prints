
export interface Review {
  id: string;
  userName: string;
  rating: number;
  comment: string;
  date: string;
}

export interface PrintArea {
  width: number;
  height: number;
  top: number;
  left: number;
}

export interface ProductVariant {
  sku: string;
  size: string;
  color: string;
  stock: number;
  priceModifier: number;
}

export interface Product {
  id: string;
  name: string;
  category: 'Apparel' | 'Home' | 'Accessories';
  price: number;
  baseImage: string;
  description: string;
  colors: string[];
  sizes?: string[];
  reviews: Review[];
  printArea?: PrintArea;
  variants?: ProductVariant[];
  isActive: boolean;
  isOutOfStock?: boolean;
}

export interface TextOverlay {
  content: string;
  color: string;
  font: 'Inter' | 'Serif' | 'Mono' | 'Cursive';
  fontSize: number;
  position: { x: number; y: number };
}

export interface Design {
  id: string;
  imageUrl?: string;
  prompt?: string;
  scale: number;
  position: { x: number; y: number };
  dpiStatus?: 'Poor' | 'Good' | 'Excellent';
  textOverlay?: TextOverlay;
  type: 'AI' | 'Upload' | 'TextOnly';
  highResUrl?: string; 
}

export interface CartItem {
  cartId: string;
  product: Product;
  selectedColor: string;
  selectedSize?: string;
  design?: Design;
  quantity: number;
}

export type OrderStatus = 'Placed' | 'Reviewing' | 'Processing' | 'Printing' | 'Shipped' | 'Delivered' | 'Cancelled' | 'Action Required';
export type PaymentStatus = 'Pending' | 'Paid' | 'Refunded' | 'Failed';

export interface NotificationRecord {
  id: string;
  type: 'Email' | 'SMS' | 'Push';
  subject: string;
  content: string;
  timestamp: string;
  status: 'Sent' | 'Delivered' | 'Failed';
}

export interface StatusEvent {
  status: OrderStatus;
  timestamp: string;
  note?: string;
  location?: string;
  triggeredNotifications?: string[]; 
}

export interface Order {
  id: string;
  date: string;
  customerEmail: string;
  customerName: string;
  customerPhone?: string;
  items: CartItem[];
  subtotal?: number;
  shipping?: number;
  discountAmount?: number;
  discountLabel?: string;
  total: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  trackingNumber: string;
  carrier?: string;
  estimatedDelivery?: string;
  isApproved?: boolean;
  history: StatusEvent[];
  notifications: NotificationRecord[];
  invoiceId?: string;
  currentLat?: number;
  currentLng?: number;
}

export type UserRole = 'super_admin' | 'order_manager' | 'designer' | 'support' | 'user';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  phone?: string;
  joinDate?: string;
  totalSpent?: number;
  savedDesigns?: Design[];
  tags?: string[];
  address?: string;
}

export interface CMSContent {
  heroTitle: string;
  heroSubtitle: string;
  heroImageUrl?: string;
  announcement: string;
  isAnnouncementActive: boolean;
  promoCode: string;
  discountPercentage: number;
  isPromoActive: boolean;
  promoBannerUrl?: string;
  specificPromoCode?: string;
  specificPromoDiscount?: number;
  specificProductId?: string;
  isSpecificPromoActive?: boolean;
}
