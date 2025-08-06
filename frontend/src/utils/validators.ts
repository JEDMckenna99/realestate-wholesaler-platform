/**
 * Email validation
 */
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Password validation
 */
export const isValidPassword = (password: string): boolean => {
  // At least 8 characters, one uppercase, one lowercase, one number
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/;
  return passwordRegex.test(password);
};

/**
 * Phone number validation
 */
export const isValidPhoneNumber = (phone: string): boolean => {
  const phoneRegex = /^\(?([0-9]{3})\)?[-. ]?([0-9]{3})[-. ]?([0-9]{4})$/;
  return phoneRegex.test(phone);
};

/**
 * ZIP code validation
 */
export const isValidZipCode = (zipCode: string): boolean => {
  const zipRegex = /^\d{5}(-\d{4})?$/;
  return zipRegex.test(zipCode);
};

/**
 * Price validation
 */
export const isValidPrice = (price: number | string): boolean => {
  const numPrice = typeof price === 'string' ? parseFloat(price) : price;
  return !isNaN(numPrice) && numPrice > 0 && numPrice <= 100000000; // Max $100M
};

/**
 * Square footage validation
 */
export const isValidSquareFootage = (sqft: number | string): boolean => {
  const numSqft = typeof sqft === 'string' ? parseInt(sqft) : sqft;
  return !isNaN(numSqft) && numSqft > 0 && numSqft <= 50000; // Max 50,000 sq ft
};

/**
 * Bedroom/bathroom count validation
 */
export const isValidRoomCount = (count: number | string): boolean => {
  const numCount = typeof count === 'string' ? parseFloat(count) : count;
  return !isNaN(numCount) && numCount >= 0 && numCount <= 20;
};

/**
 * Required field validation
 */
export const isRequired = (value: any): boolean => {
  if (typeof value === 'string') {
    return value.trim().length > 0;
  }
  return value !== null && value !== undefined;
};

/**
 * Minimum length validation
 */
export const hasMinLength = (value: string, minLength: number): boolean => {
  return value.trim().length >= minLength;
};

/**
 * Maximum length validation
 */
export const hasMaxLength = (value: string, maxLength: number): boolean => {
  return value.trim().length <= maxLength;
};

/**
 * Form validation errors type
 */
export interface ValidationErrors {
  [key: string]: string;
}

/**
 * Validate login form
 */
export const validateLoginForm = (email: string, password: string): ValidationErrors => {
  const errors: ValidationErrors = {};

  if (!isRequired(email)) {
    errors.email = 'Email is required';
  } else if (!isValidEmail(email)) {
    errors.email = 'Please enter a valid email address';
  }

  if (!isRequired(password)) {
    errors.password = 'Password is required';
  }

  return errors;
};

/**
 * Validate registration form
 */
export const validateRegistrationForm = (data: {
  email: string;
  password: string;
  password_confirm: string;
  first_name: string;
  last_name: string;
  role: string;
}): ValidationErrors => {
  const errors: ValidationErrors = {};

  if (!isRequired(data.first_name)) {
    errors.first_name = 'First name is required';
  } else if (!hasMinLength(data.first_name, 2)) {
    errors.first_name = 'First name must be at least 2 characters';
  }

  if (!isRequired(data.last_name)) {
    errors.last_name = 'Last name is required';
  } else if (!hasMinLength(data.last_name, 2)) {
    errors.last_name = 'Last name must be at least 2 characters';
  }

  if (!isRequired(data.email)) {
    errors.email = 'Email is required';
  } else if (!isValidEmail(data.email)) {
    errors.email = 'Please enter a valid email address';
  }

  if (!isRequired(data.password)) {
    errors.password = 'Password is required';
  } else if (!isValidPassword(data.password)) {
    errors.password = 'Password must be at least 8 characters with uppercase, lowercase, and number';
  }

  if (!isRequired(data.password_confirm)) {
    errors.password_confirm = 'Please confirm your password';
  } else if (data.password !== data.password_confirm) {
    errors.password_confirm = 'Passwords do not match';
  }

  if (!isRequired(data.role)) {
    errors.role = 'Please select a role';
  }

  return errors;
};

/**
 * Validate listing form
 */
export const validateListingForm = (data: {
  title: string;
  description: string;
  price: number | string;
  address: string;
  city: string;
  state: string;
  zip_code: string;
  bedrooms: number | string;
  bathrooms: number | string;
  square_footage: number | string;
  property_type: string;
}): ValidationErrors => {
  const errors: ValidationErrors = {};

  if (!isRequired(data.title)) {
    errors.title = 'Title is required';
  } else if (!hasMinLength(data.title, 5)) {
    errors.title = 'Title must be at least 5 characters';
  } else if (!hasMaxLength(data.title, 200)) {
    errors.title = 'Title must be less than 200 characters';
  }

  if (!isRequired(data.description)) {
    errors.description = 'Description is required';
  } else if (!hasMinLength(data.description, 20)) {
    errors.description = 'Description must be at least 20 characters';
  }

  if (!isRequired(data.price.toString())) {
    errors.price = 'Price is required';
  } else if (!isValidPrice(data.price)) {
    errors.price = 'Please enter a valid price';
  }

  if (!isRequired(data.address)) {
    errors.address = 'Address is required';
  }

  if (!isRequired(data.city)) {
    errors.city = 'City is required';
  }

  if (!isRequired(data.state)) {
    errors.state = 'State is required';
  }

  if (!isRequired(data.zip_code)) {
    errors.zip_code = 'ZIP code is required';
  } else if (!isValidZipCode(data.zip_code)) {
    errors.zip_code = 'Please enter a valid ZIP code';
  }

  if (!isRequired(data.bedrooms.toString())) {
    errors.bedrooms = 'Number of bedrooms is required';
  } else if (!isValidRoomCount(data.bedrooms)) {
    errors.bedrooms = 'Please enter a valid number of bedrooms';
  }

  if (!isRequired(data.bathrooms.toString())) {
    errors.bathrooms = 'Number of bathrooms is required';
  } else if (!isValidRoomCount(data.bathrooms)) {
    errors.bathrooms = 'Please enter a valid number of bathrooms';
  }

  if (!isRequired(data.square_footage.toString())) {
    errors.square_footage = 'Square footage is required';
  } else if (!isValidSquareFootage(data.square_footage)) {
    errors.square_footage = 'Please enter valid square footage';
  }

  if (!isRequired(data.property_type)) {
    errors.property_type = 'Property type is required';
  }

  return errors;
};