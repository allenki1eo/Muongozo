import { NextRequest, NextResponse } from 'next/server';
import { operatorAccess } from './lib/operator';

export function middleware(req: NextRequest) {
  const response = operatorAccess(req.headers, req.method) ?? NextResponse.next();
  response.headers.set('Cache-Control', 'private, no-store');
  return response;
}

export const config = { matcher: ['/dashboard/:path*', '/api/:path*', '/embed/:path*'] };
