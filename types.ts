
export enum View {
  DASHBOARD = 'DASHBOARD',
  INVENTORY = 'INVENTORY',
  SERVICE_KITS = 'SERVICE_KITS',
  ORDERS = 'ORDERS',
  PROCUREMENT = 'PROCUREMENT',
  DOCUMENTS = 'DOCUMENTS',
  CRM = 'CRM'
}

export enum LeadStage {
  NEW = 'NEW',
  MEASUREMENT = 'MEASUREMENT',
  ESTIMATION = 'ESTIMATION',
  CONTRACT = 'CONTRACT',
  INSTALLATION = 'INSTALLATION',
  WON = 'WON',
  LOST = 'LOST'
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  totalSpent: number;
  orderIds: string[];
  createdAt: string;
}

export interface Lead {
  id: string;
  customerId: string;
  title: string;
  amount: number;
  stage: LeadStage;
  managerName: string;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  stock: number;
  minStock: number;
  purchasePrice: number;
  unit: string;
}

export interface KitComponent {
  productId: string;
  quantity: number;
}

export interface ServiceKit {
  id: string;
  name: string;
  description: string;
  components: KitComponent[];
  baseSalePrice: number;
}

export interface OrderItem {
  id: string;
  type: 'product' | 'kit';
  targetId: string;
  name: string;
  quantity: number;
  pricePerUnit: number;
  costPerUnit: number;
  // Позволяет хранить индивидуальный состав материалов для конкретного заказа
  manualComponents?: KitComponent[];
}

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  leadId?: string; // Связь со сделкой в CRM
  date: string;
  status: 'draft' | 'confirmed' | 'delivered';
  items: OrderItem[];
  totalAmount: number;
  totalCost: number;
}

export interface Document {
  id: string;
  type: 'invoice' | 'upd' | 'bill';
  relatedOrderId?: string;
  relatedProcurementId?: string;
  number: string;
  date: string;
  amount: number;
  fileName: string;
}
