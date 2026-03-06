import * as crypto from 'crypto';
import { Model } from 'mongoose';
import axios from 'axios';
import { uploadCode } from 'src/helpers/upload-delete.files';

/**
 * Generates a secure OTP using only digits 1-6
 * @param length The length of the OTP to generate
 * @returns A string containing the generated OTP
 */
export function generateSecureOTP(length: number = 6): string {
  const allowedDigits = '123456';
  const randomValues = new Uint8Array(length);

  crypto.randomFillSync(randomValues);

  let otp = '';
  for (let i = 0; i < length; i++) {
    const randomIndex = randomValues[i] % allowedDigits.length;
    otp += allowedDigits[randomIndex];
  }

  return otp;
}

/**
 * Generates a secure OTP using only digits 1-6 (async version)
 * @param length The length of the OTP to generate
 * @returns Promise<string> containing the generated OTP
 */
export async function generateSecureOTPAsync(length: number = 6): Promise<string> {
  return new Promise((resolve, reject) => {
    try {
      const allowedDigits = '123456';
      const randomValues = new Uint8Array(length);

      crypto.randomFill(randomValues, (err, buf) => {
        if (err) {
          console.error(err);
          reject(
            new Error(err instanceof Error ? err.message : 'Failed to generate random values'),
          );
          return;
        }

        try {
          let otp = '';
          for (let i = 0; i < length; i++) {
            const randomIndex = buf[i] % allowedDigits.length;
            otp += allowedDigits[randomIndex];
          }
          resolve(otp);
        } catch (error) {
          console.error(error);
          reject(new Error('Failed to generate OTP'));
        }
      });
    } catch (error) {
      console.error(error);
      reject(new Error('Failed to initialize OTP generation'));
    }
  });
}

/**
 * Verifies if an OTP contains only allowed digits (1-6)
 * @param otp The OTP to verify
 * @returns boolean indicating if OTP is valid
 */
export function isValidOTP(otp: string): boolean {
  const allowedDigits = new Set(['1', '2', '3', '4', '5', '6']);
  return otp.split('').every(digit => allowedDigits.has(digit));
}

/**
 * Generate a unique username from a full name (OPTIMIZED VERSION)
 * @param name - The full name to convert to username
 * @param userModel - Mongoose model to check for uniqueness
 * @returns Promise<string> - Unique username
 */
export const generateUniqueUsername = async (
  name: string,
  userModel: Model<any>,
): Promise<string> => {
  if (!name || name.trim() === '') {
    throw new Error('Name is required for username generation');
  }

  // Clean and format the name
  let baseUsername = name
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '') // Remove special characters and spaces
    .substring(0, 20); // Limit length

  // If the cleaned name is empty, use a fallback
  if (!baseUsername) {
    baseUsername = 'user';
  }

  // OPTIMIZED: Get all existing usernames that start with base in ONE query
  const existingUsernames = await userModel
    .find({
      userName: { $regex: `^${baseUsername}\\d*$` }, // Match baseUsername + optional digits
    })
    .select('userName')
    .lean();

  // Extract just the usernames into a Set for O(1) lookup
  const usernameSet = new Set(existingUsernames.map(user => user.userName));

  // Check if base username is available
  if (!usernameSet.has(baseUsername)) {
    return baseUsername;
  }

  // Find the first available numbered username
  for (let counter = 2; counter <= 999; counter++) {
    const candidateUsername = `${baseUsername}${counter}`;
    if (!usernameSet.has(candidateUsername)) {
      return candidateUsername;
    }
  }

  // If all numbered options are taken, use random number
  let randomUsername;
  let attempts = 0;
  do {
    const randomSuffix = Math.floor(Math.random() * 9999) + 1000;
    randomUsername = `${baseUsername}${randomSuffix}`;
    attempts++;
  } while (usernameSet.has(randomUsername) && attempts < 10);

  // Final fallback: timestamp-based
  if (usernameSet.has(randomUsername)) {
    randomUsername = `${baseUsername}${Date.now().toString().slice(-6)}`;
  }

  return randomUsername;
};

/**
 * Download profile image from URL and upload to S3 using existing infrastructure
 * @param imageUrl - URL of the profile image
 * @param folder - Folder name (e.g., 'profiles')
 * @returns Promise<string | null> - S3 path (e.g., "profiles/123456789.jpg") or null if failed
 */
export const downloadAndSaveProfileImage = async (
  imageUrl: string,
  folder: string = 'profiles',
): Promise<string | null> => {
  try {
    // Validate URL
    if (!imageUrl || !imageUrl.startsWith('http')) {
      return null;
    }

    // Skip if URL looks like a placeholder or invalid
    if (imageUrl.includes('placeholder') || imageUrl.includes('...') || imageUrl.length < 10) {
      return null;
    }

    // Download image
    const response = await axios.get(imageUrl, {
      responseType: 'arraybuffer',
      timeout: 10000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; SocialLogin/1.0)',
        Accept: 'image/*',
      },
      maxRedirects: 5,
      validateStatus: status => status >= 200 && status < 400,
    });

    // Determine file extension from content type or URL
    let extension = 'jpg';
    const contentType = response.headers['content-type'];
    if (contentType) {
      if (contentType.includes('png')) extension = 'png';
      else if (contentType.includes('gif')) extension = 'gif';
      else if (contentType.includes('webp')) extension = 'webp';
      else if (contentType.includes('jpeg') || contentType.includes('jpg')) extension = 'jpg';
    }

    // Fallback to URL extension
    if (extension === 'jpg') {
      if (imageUrl.includes('.png')) extension = 'png';
      else if (imageUrl.includes('.gif')) extension = 'gif';
      else if (imageUrl.includes('.webp')) extension = 'webp';
    }

    // Create file object for S3 upload
    const fileObject = {
      originalname: `social_profile.${extension}`,
      mimetype: response.headers['content-type'] || `image/${extension}`,
      buffer: response.data,
    };

    // Upload to S3 using existing infrastructure
    const s3Path = await uploadCode(fileObject, folder);
    return s3Path || null;
  } catch (error) {
    // Silent failure for profile images - don't block registration
    return null;
  }
};
