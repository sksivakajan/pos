const normalizePhoneE164 = (phone) => {
  if (!phone) return null;

  const raw = String(phone).trim();
  const digits = raw.replace(/\D/g, '');

  if (!digits) return null;

  if (raw.startsWith('+') || digits.startsWith('94')) {
    const national = digits.startsWith('94') ? digits : digits;
    return national.startsWith('94') ? `+${national}` : `+${digits}`;
  }

  if (digits.startsWith('0') && digits.length === 10) {
    return `+94${digits.slice(1)}`;
  }

  if (digits.length === 9) {
    return `+94${digits}`;
  }

  return `+${digits}`;
};

const toWhatsAppAddress = (phone) => {
  const normalized = normalizePhoneE164(
    String(phone).replace(/^whatsapp:/i, '')
  );
  if (!normalized) return null;
  return `whatsapp:${normalized}`;
};

const phonesMatch = (a, b) => {
  const na = normalizePhoneE164(a);
  const nb = normalizePhoneE164(b);
  return na && nb && na === nb;
};

module.exports = { normalizePhoneE164, toWhatsAppAddress, phonesMatch };
