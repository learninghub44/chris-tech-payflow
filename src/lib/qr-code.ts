import QRCode from 'qrcode';

export async function generateQRCode(
  url: string,
  options?: {
    width?: number;
    margin?: number;
    color?: {
      dark?: string;
      light?: string;
    };
  }
): Promise<Buffer> {
  const defaultOptions = {
    width: 300,
    margin: 2,
    color: {
      dark: '#000000',
      light: '#FFFFFF',
    },
    ...options,
  };

  return await QRCode.toBuffer(url, defaultOptions);
}

export async function generateQRCodeDataURL(
  url: string,
  options?: {
    width?: number;
    margin?: number;
    color?: {
      dark?: string;
      light?: string;
    };
  }
): Promise<string> {
  const defaultOptions = {
    width: 300,
    margin: 2,
    color: {
      dark: '#000000',
      light: '#FFFFFF',
    },
    ...options,
  };

  return await QRCode.toDataURL(url, defaultOptions);
}

export async function generateQRCodeSVG(
  url: string,
  options?: {
    width?: number;
    margin?: number;
    color?: {
      dark?: string;
      light?: string;
    };
  }
): Promise<string> {
  const defaultOptions = {
    width: 300,
    margin: 2,
    type: 'svg' as const,
    color: {
      dark: '#000000',
      light: '#FFFFFF',
    },
    ...options,
  };

  return await QRCode.toString(url, defaultOptions);
}
