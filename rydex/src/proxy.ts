import { NextRequest, NextResponse } from "next/server"
import { auth } from "./auth"


const locales = ['en', 'zh']

const PUBLIC_ROUTES = ["/", "/about-us", "/contact"] 

export async function proxy(req: NextRequest) {
    const { pathname } = req.nextUrl

    if (
        pathname.startsWith("/_next") ||
        pathname.startsWith("/favicon.ico") || 
        /\.(png|jpg|jpeg|gif|svg|webp|ico)$/i.test(pathname) ||
        pathname.startsWith("/api/auth") 
    ) {
        return NextResponse.next()
    }

    let pathnameWithoutLocale = pathname
    const pathnameParts = pathname.split('/')
    if (locales.includes(pathnameParts[1])) {
        pathnameWithoutLocale = pathname.replace(`/${pathnameParts[1]}`, '') || '/'
    }

    if (PUBLIC_ROUTES.includes(pathnameWithoutLocale)) {
        return NextResponse.next()
    }

    const session = await auth()
    if (!session) {

        return NextResponse.redirect(new URL("/", req.url))
    }

    const role = (session.user as { role?: string } | undefined)?.role

    if (pathnameWithoutLocale.startsWith("/admin")) {
        if (role !== "admin") {
            return NextResponse.redirect(new URL("/", req.url))
        }
    }

    if (pathnameWithoutLocale.startsWith("/partner")) {
        if (pathnameWithoutLocale.startsWith("/partner/onboarding")) {
            return NextResponse.next()
        }
        if (role !== "partner") {
            return NextResponse.redirect(new URL("/", req.url))
        }
    }

    return NextResponse.next()
}

export const config = {
    matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"]
}