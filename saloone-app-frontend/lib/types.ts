export type Role = "customer" | "admin";

export type ServiceStatus = "active" | "inactive";

export type Service = {
  id: string;
  serviceName: string;
  category: string;
  description: string;
  price: number;
  duration: number;
  image: string;
  status: ServiceStatus;
  createdAt?: string;
  updatedAt?: string;
};

export type AppointmentStatus = "pending" | "confirmed" | "cancelled";
export type PaymentStatus = "unpaid" | "paid";

export type CustomerSummary = {
  id: string;
  name: string;
  email: string;
  image?: string;
  phone?: string;
  isBlocked?: boolean;
};

export type Appointment = {
  id: string;
  serviceId: string;
  customerId: string;
  appointmentDate: string;
  timeSlot: string;
  message?: string;
  servicePrice: number;
  paymentStatus: PaymentStatus;
  status: AppointmentStatus;
  serviceName: string;
  serviceCategory: string;
  serviceImage: string;
  customerName: string;
  customerEmail: string;
  createdAt: string;
  updatedAt?: string;
  service?: Service | null;
  customer?: CustomerSummary;
};

export type Transaction = {
  id: string;
  appointmentId: string;
  customerId: string;
  amount: number;
  currency: string;
  stripeSessionId: string;
  status: "paid" | "failed";
  customerName: string;
  customerEmail: string;
  serviceName: string;
  serviceId: string;
  appointmentDate: string;
  timeSlot: string;
  createdAt: string;
};

export type CustomerStats = {
  totalAppointments: number;
  pending: number;
  confirmed: number;
  cancelled: number;
  paidPayments: number;
  totalSpent: number;
  currency: string;
};

export type AdminStats = {
  totalCustomers: number;
  activeServices: number;
  totalAppointments: number;
  pending: number;
  confirmed: number;
  cancelled: number;
  successfulPayments: number;
  totalRevenue: number;
  currency: string;
};

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  image?: string;
  phone?: string;
  role: Role;
  isBlocked: boolean;
  createdAt?: string;
  appointmentCount: number;
  totalSpent: number;
};

export type Profile = {
  id: string;
  name: string;
  email: string;
  image?: string;
  phone?: string;
  role: Role;
  isBlocked: boolean;
  createdAt?: string;
};

export type ServiceInput = {
  serviceName: string;
  category: string;
  description: string;
  price: number;
  duration: number;
  image: string;
  status: ServiceStatus;
};

export type SlotAvailability = {
  date: string;
  slots: { slot: string; available: boolean }[];
};
