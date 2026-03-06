export const emailSubject = {
  deleteOtp: (language: string) => {
    if (language === 'de') {
      return 'OTP für die Löschung eines Kontos';
    }
    return 'OTP for deleting an account';
  },

  emailVerification: (language: string) => {
    if (language === 'de') {
      return 'Ihre Verifizierungs-OTP';
    }
    return 'Your Verification OTP';
  },

  forgotPassword: (language: string) => {
    if (language === 'de') {
      return 'Passwort zurücksetzen';
    }
    return 'Password Reset';
  },

  passwordChange: (language: string) => {
    if (language === 'de') {
      return 'Passwortänderung';
    }
    return 'Password Change';
  },

  emailChange: (language: string) => {
    if (language === 'de') {
      return 'E-Mail-Änderung bestätigen';
    }
    return 'Confirm Email Change';
  },
};

export const emailContent = {
  deleteAccountOTP: (otp: string, language: string) => {
    if (language === 'de') {
      return `
        <p>Hier ist Ihr OTP-Code: <b>${otp}</b> zum Löschen eines Kontos</p>
        <p>Dieser Code läuft in 15 Minuten ab.</p>
        <br/>
        <p>Mit freundlichen Grüßen,</p>
        <p><b>Gaurdian Team</b></p>
      `;
    }
    return `
        <p>Here is your OTP code: <b>${otp}</b> to delete your account</p>
        <p>This code will expire in 15 minutes.</p>
        <br/>
        <p>Best regards,</p>
        <p><b>Gaurdian Team</b></p>
      `;
  },

  emailVerification: (otp: string, language: string) => {
    if (language === 'de') {
      return `
        <p>Hier ist Ihr Verifizierungs-Code: <b>${otp}</b></p>
        <p>Dieser Code läuft in 15 Minuten ab.</p>
        <br/>
        <p>Mit freundlichen Grüßen,</p>
        <p><b>Gaurdian Team</b></p>
      `;
    }
    return `
        <p>Here is your verification code: <b>${otp}</b></p>
        <p>This code will expire in 15 minutes.</p>
        <br/>
        <p>Best regards,</p>
        <p><b>Gaurdian Team</b></p>
      `;
  },

  forgotPassword: (otp: string, language: string) => {
    if (language === 'de') {
      return `
        <p>Hier ist Ihr Code zum Zurücksetzen des Passworts: <b>${otp}</b></p>
        <p>Dieser Code läuft in 15 Minuten ab.</p>
        <br/>
        <p>Mit freundlichen Grüßen,</p>
        <p><b>Gaurdian Team</b></p>
      `;
    }
    return `
        <p>Here is your password reset code: <b>${otp}</b></p>
        <p>This code will expire in 15 minutes.</p>
        <br/>
        <p>Best regards,</p>
        <p><b>Gaurdian Team</b></p>
      `;
  },
};
