import { Injectable } from '@nestjs/common';
import { randomBytes } from 'crypto';
import * as speakeasy from 'speakeasy';
import * as crypto from 'crypto';

@Injectable()
class GenerateOtpCode {
  generateOtp(length: number = 6): string {
    const secret = speakeasy.generateSecret({ length: 20 });
    const token = speakeasy.totp({
      secret: secret.base32,
      encoding: 'base32',
      digits: length,
      step: 30,
    });

    return token;
  }
}

const generateRandomHex = (length: number) => {
  return crypto.randomBytes(length).toString('hex');
};

const generateAccessCode = () => {
  const timeStamp = Date.now();
  const num = 999999 - Number(timeStamp.toString().slice(7));
  return `ACCCODE${num.toString()}`;
};

class GenerateRandomString {
  randomString = (length: number) => {
    const characters = process.env.RANDOM_STRING;
    const charactersLength = characters.length;

    // Generate cryptographically secure random bytes
    const randomBytesBuffer = randomBytes(length);
    let result = '';

    for (let i = 0; i < length; i++) {
      // Map each random byte to a character index
      result += characters.charAt(randomBytesBuffer[i] % charactersLength);
    }

    return result;
  };
}

class GetMonthDate {
  getMonthDate = date => {
    const CurrentMonthstart = new Date(date);

    const CurrentMonthend = new Date(CurrentMonthstart);
    CurrentMonthend.setMonth(CurrentMonthend.getMonth() + 1);
    CurrentMonthend.setDate(0);
    CurrentMonthend.setHours(23, 59, 59, 999);
    const currentMonthDate = { start: CurrentMonthstart, end: CurrentMonthend };

    const startOfPreviousMonth = new Date(date);
    startOfPreviousMonth.setMonth(startOfPreviousMonth.getMonth() - 1);
    startOfPreviousMonth.setDate(1);

    const endOfPreviousMonth = new Date(startOfPreviousMonth);
    endOfPreviousMonth.setMonth(endOfPreviousMonth.getMonth() + 1);
    endOfPreviousMonth.setDate(0);
    endOfPreviousMonth.setHours(23, 59, 59, 999);

    const previousMonthDate = {
      start: startOfPreviousMonth,
      end: endOfPreviousMonth,
    };
    return { currentMonthDate, previousMonthDate };
  };
}

/**
 * Calculate distance between two coordinates using Haversine formula
 * @param lat1 Latitude of first point
 * @param lon1 Longitude of first point
 * @param lat2 Latitude of second point
 * @param lon2 Longitude of second point
 * @returns Distance in kilometers with 2 decimal places
 */
export function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  return Math.round(distance * 100) / 100; // Round to 2 decimal places
}

export {
  generateAccessCode,
  generateRandomHex,
  GenerateOtpCode,
  GenerateRandomString,
  GetMonthDate,
};
