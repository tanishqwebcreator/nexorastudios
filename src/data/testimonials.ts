export interface TestimonialItem {
  quote: string;
  name: string;
  role: string;
  company: string;
  projectType: string;
}

export interface TestimonialsConfig {
  enabled: boolean;
  items: TestimonialItem[];
}

export const TESTIMONIALS_CONFIG: TestimonialsConfig = {
  enabled: false,
  items: [],
};
