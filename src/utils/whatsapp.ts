import { BRAND_INFO, MEASUREMENT_GUIDE_FIELDS } from '../data/keshData';
import type { OrderFormState } from '../types';

export function buildWhatsAppUrl(message: string, rawNumber?: string): string {
  const digits = (rawNumber || BRAND_INFO.whatsappNumberRaw).replace(/\D/g, '');
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${digits || BRAND_INFO.whatsappNumberRaw}?text=${encoded}`;
}

export function buildMeasurementSummary(order: OrderFormState): string {
  if (order.needMeasurementAssistance) {
    const filled = MEASUREMENT_GUIDE_FIELDS.filter(
      (field) => order.measurements[field.key].trim().length > 0
    );
    if (filled.length === 0) {
      return 'Client requested measurement assistance (CM)';
    }
    const entries = filled
      .map((f) => `${f.label}: ${order.measurements[f.key]}cm`)
      .join(', ');
    return `Needs Measurement Assistance · Partial: ${entries}`;
  }

  const filled = MEASUREMENT_GUIDE_FIELDS.filter(
    (field) => order.measurements[field.key].trim().length > 0
  );
  if (filled.length === 0) {
    return 'To be confirmed during consultation';
  }
  return filled.map((f) => `${f.label}: ${order.measurements[f.key]}cm`).join(', ');
}

export function buildFabricSummary(order: OrderFormState): string {
  if (order.fabricOption === 'have-fabric') {
    const extras = [
      order.colorPreference ? `Color: ${order.colorPreference}` : '',
      order.fabricNotes ? `Notes: ${order.fabricNotes}` : '',
    ]
      .filter(Boolean)
      .join(' | ');
    return extras ? `Client Has Own Fabric (${extras})` : 'Client Has Own Fabric';
  }

  const details = [
    order.fabricType ? `Type: ${order.fabricType}` : '',
    order.colorPreference ? `Color: ${order.colorPreference}` : '',
    order.fabricBudget ? `Budget: ${order.fabricBudget}` : '',
    order.fabricNotes ? `Notes: ${order.fabricNotes}` : '',
  ]
    .filter(Boolean)
    .join(' | ');
  return `Kesh Design to Supply Fabric${details ? ` (${details})` : ''}`;
}

export function buildDeliverySummary(order: OrderFormState): string {
  if (order.deliveryMethod === 'studio-pickup') {
    return `Studio Pickup — Ibadan Atelier (${order.city || 'Ibadan'}, ${order.state || 'Oyo State'})`;
  }
  const addressParts = [
    order.deliveryFullAddress || order.deliveryAddress,
    order.landmark ? `Landmark: ${order.landmark}` : '',
    order.city,
    order.deliveryState || order.state,
    order.country,
  ].filter(Boolean);
  const recipient = order.recipientName
    ? `Recipient: ${order.recipientName}${order.recipientPhone ? ` (${order.recipientPhone})` : ''} — `
    : '';
  return `Home Delivery — ${recipient}${addressParts.join(', ') || 'Address to be confirmed'}`;
}

export function formatOrderWhatsAppMessage(
  order: OrderFormState,
  selectedStyleTitles: string[],
  uploadedFileNames: string[]
): string {
  const measurementSummary = buildMeasurementSummary(order);
  const fabricSummary = buildFabricSummary(order);
  const deliverySummary = buildDeliverySummary(order);

  const noteSegments: string[] = [];
  if (order.preferredStyleCategory) {
    noteSegments.push(`Style Category: ${order.preferredStyleCategory}`);
  }
  if (order.budgetRange) {
    noteSegments.push(`Budget: ${order.budgetRange}`);
  }
  if (order.eventDate) {
    noteSegments.push(`Event Date: ${order.eventDate}`);
  }
  if (selectedStyleTitles.length > 0) {
    noteSegments.push(`Selected Gallery Styles: ${selectedStyleTitles.join(', ')}`);
  }
  if (uploadedFileNames.length > 0) {
    noteSegments.push(
      `Inspiration Files Ready (${uploadedFileNames.length}): ${uploadedFileNames.join(', ')}`
    );
  }
  if (order.styleNotes.trim()) {
    noteSegments.push(`Style Notes: ${order.styleNotes.trim()}`);
  }
  if (order.phoneNumber || order.email) {
    noteSegments.push(
      `Contact: ${[order.phoneNumber, order.email].filter(Boolean).join(' / ')}`
    );
  }

  return [
    'Hello Kesh Design,',
    'I would like to place an order.',
    'Name:',
    order.fullName.trim() || '[Customer Name]',
    'Service:',
    order.serviceType,
    'Occasion:',
    order.occasionType.trim() || 'Not specified',
    'Delivery Date:',
    order.preferredDeliveryDate || 'Flexible / To be confirmed',
    'Measurements:',
    measurementSummary,
    'Fabric:',
    fabricSummary,
    'Delivery Location:',
    deliverySummary,
    'Additional Notes:',
    noteSegments.length > 0 ? noteSegments.join(' | ') : 'None',
    'Thank you.',
  ].join('\n');
}
