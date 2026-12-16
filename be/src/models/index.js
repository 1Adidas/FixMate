'use strict';

/**
 * ==============================================================
 * MODELS INDEX - Associations khớp với cấu trúc DB thực tế
 * ==============================================================
 */

const { sequelize } = require('../config/database');

const Role               = require('./Role');
const User               = require('./User');
const DeviceCategory     = require('./DeviceCategory');
const DeviceBrand        = require('./DeviceBrand');
const CustomerDevice     = require('./CustomerDevice');
const ServiceCategory    = require('./ServiceCategory');
const Service            = require('./Service');
const SparePart          = require('./SparePart');
const OrderStatus        = require('./OrderStatus');
const RepairOrder        = require('./RepairOrder');
const OrderStatusHistory = require('./OrderStatusHistory');
const OrderService       = require('./OrderService');
const OrderSparePart     = require('./OrderSparePart');
const Review             = require('./Review');
const OrderAttachment    = require('./OrderAttachment');
const Notification       = require('./Notification');
const ChatHistory        = require('./ChatHistory');
const ChatbotKnowledge   = require('./ChatbotKnowledge');
const Permission         = require('./Permission');
const RolePermission     = require('./RolePermission');
const SystemSetting      = require('./SystemSetting');

// =============================================
// ASSOCIATIONS
// =============================================

// Roles & Permissions (Many-to-Many through role_permissions)
Role.belongsToMany(Permission, { through: RolePermission, foreignKey: 'role_id', otherKey: 'permission_id', as: 'permissions' });
Permission.belongsToMany(Role, { through: RolePermission, foreignKey: 'permission_id', otherKey: 'role_id', as: 'roles' });
Role.hasMany(RolePermission, { foreignKey: 'role_id', as: 'rolePermissions' });
RolePermission.belongsTo(Role, { foreignKey: 'role_id', as: 'role' });
Permission.hasMany(RolePermission, { foreignKey: 'permission_id', as: 'rolePermissions' });
RolePermission.belongsTo(Permission, { foreignKey: 'permission_id', as: 'permission' });

// Roles & Users (role_id)
Role.hasMany(User, { foreignKey: 'role_id', as: 'users' });
User.belongsTo(Role, { foreignKey: 'role_id', as: 'role' });

// Customer Devices (user_id -> user)
User.hasMany(CustomerDevice, { foreignKey: 'user_id', as: 'devices' });
CustomerDevice.belongsTo(User, { foreignKey: 'user_id', as: 'customer' });

DeviceCategory.hasMany(CustomerDevice, { foreignKey: 'category_id', as: 'devices' });
CustomerDevice.belongsTo(DeviceCategory, { foreignKey: 'category_id', as: 'category' });

DeviceBrand.hasMany(CustomerDevice, { foreignKey: 'brand_id', as: 'devices' });
CustomerDevice.belongsTo(DeviceBrand, { foreignKey: 'brand_id', as: 'brand' });

// Services
ServiceCategory.hasMany(Service, { foreignKey: 'category_id', as: 'services' });
Service.belongsTo(ServiceCategory, { foreignKey: 'category_id', as: 'category' });

// Repair Orders
User.hasMany(RepairOrder, { foreignKey: 'customer_id', as: 'orders' });
RepairOrder.belongsTo(User, { foreignKey: 'customer_id', as: 'customer' });

User.hasMany(RepairOrder, { foreignKey: 'technician_id', as: 'assigned_orders' });
RepairOrder.belongsTo(User, { foreignKey: 'technician_id', as: 'technician' });

CustomerDevice.hasMany(RepairOrder, { foreignKey: 'device_id', as: 'orders' });
RepairOrder.belongsTo(CustomerDevice, { foreignKey: 'device_id', as: 'device' });

OrderStatus.hasMany(RepairOrder, { foreignKey: 'status_id', as: 'orders' });
RepairOrder.belongsTo(OrderStatus, { foreignKey: 'status_id', as: 'status' });

// Order Status History (updated_by -> user)
RepairOrder.hasMany(OrderStatusHistory, { foreignKey: 'order_id', as: 'statusHistory' });
OrderStatusHistory.belongsTo(RepairOrder, { foreignKey: 'order_id', as: 'order' });

OrderStatus.hasMany(OrderStatusHistory, { foreignKey: 'status_id', as: 'history' });
OrderStatusHistory.belongsTo(OrderStatus, { foreignKey: 'status_id', as: 'status' });

User.hasMany(OrderStatusHistory, { foreignKey: 'updated_by', as: 'statusChanges' });
OrderStatusHistory.belongsTo(User, { foreignKey: 'updated_by', as: 'updatedBy' });

// Order Services (composite PK: order_id + service_id)
RepairOrder.hasMany(OrderService, { foreignKey: 'order_id', as: 'orderServices' });
OrderService.belongsTo(RepairOrder, { foreignKey: 'order_id', as: 'order' });
OrderService.belongsTo(Service, { foreignKey: 'service_id', as: 'service' });
Service.hasMany(OrderService, { foreignKey: 'service_id', as: 'orderItems' });

// Order Spare Parts (composite PK: order_id + part_id)
RepairOrder.hasMany(OrderSparePart, { foreignKey: 'order_id', as: 'orderSpareParts' });
OrderSparePart.belongsTo(RepairOrder, { foreignKey: 'order_id', as: 'order' });
OrderSparePart.belongsTo(SparePart, { foreignKey: 'part_id', as: 'sparePart' });
SparePart.hasMany(OrderSparePart, { foreignKey: 'part_id', as: 'orderItems' });

// Reviews
RepairOrder.hasOne(Review, { foreignKey: 'order_id', as: 'review' });
Review.belongsTo(RepairOrder, { foreignKey: 'order_id', as: 'order' });
User.hasMany(Review, { foreignKey: 'customer_id', as: 'reviews' });
Review.belongsTo(User, { foreignKey: 'customer_id', as: 'customer' });

// Chat History
User.hasMany(ChatHistory, { foreignKey: 'user_id', as: 'chatHistory' });
ChatHistory.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// Order Attachments (Images Before/After & Documents)
RepairOrder.hasMany(OrderAttachment, { foreignKey: 'order_id', as: 'attachments' });
OrderAttachment.belongsTo(RepairOrder, { foreignKey: 'order_id', as: 'order' });
User.hasMany(OrderAttachment, { foreignKey: 'uploaded_by', as: 'uploadedAttachments' });
OrderAttachment.belongsTo(User, { foreignKey: 'uploaded_by', as: 'uploader' });

// Notifications
User.hasMany(Notification, { foreignKey: 'user_id', as: 'notifications' });
Notification.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
RepairOrder.hasMany(Notification, { foreignKey: 'order_id', as: 'notifications' });
Notification.belongsTo(RepairOrder, { foreignKey: 'order_id', as: 'order' });

// =============================================
// EXPORT
// =============================================
module.exports = {
  sequelize,
  Role, User,
  DeviceCategory, DeviceBrand, CustomerDevice,
  ServiceCategory, Service, SparePart,
  OrderStatus, RepairOrder, OrderStatusHistory,
  OrderService, OrderSparePart,
  Review, OrderAttachment, Notification, ChatHistory, ChatbotKnowledge,
  Permission, RolePermission, SystemSetting,
};
