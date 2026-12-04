import { z } from 'zod';

export const contactInquirySchema = z.object({
  name: z.string().trim().min(2, 'Please enter your full name.').max(140),
  email: z.string().trim().email('Please provide a valid email address.'),
  phone: z.string().trim().max(30).optional().or(z.literal('')),
  company: z.string().trim().max(140).optional().or(z.literal('')),
  serviceInterestedIn: z.string().trim().min(2, 'Please select a service.').max(140),
  budgetRange: z.string().trim().max(80).optional().or(z.literal('')),
  message: z.string().trim().min(10, 'Please tell us a bit more about your project (at least 10 characters).').max(5000),
});
