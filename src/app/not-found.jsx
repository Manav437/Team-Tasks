"use client";
import Image from "next/image";
import Link from "next/link";
import { PiArrowRight } from "react-icons/pi";

export default function NotFound() {
    return (
        <main className="flex min-h-screen items-center justify-center bg-canvas px-4 py-12 text-ink">
            <div className="w-full max-w-sm">
                <Link href="/" className="mb-5 inline-flex items-center gap-2.5 rounded-md text-sm font-semibold tracking-tight text-ink focus-visible:ring-2 focus-visible:ring-blue-300">
                    <Image
                        height={28}
                        width={28}
                        alt=""
                        src="/TaskPilot-favicon.png"
                        priority
                    />
                    Team Tasks
                </Link>
                <section className="w-full rounded-md border border-line bg-panel p-7 shadow-sm" aria-labelledby="not-found-heading">
                    <p className="font-mono text-xs uppercase tracking-widest text-subtle">404 / Page not found</p>
                    <h1 id="not-found-heading" className="mt-4 text-2xl font-medium tracking-tight text-ink">
                        This page isn&apos;t on the board.
                    </h1>
                    <p className="mt-3 text-sm leading-relaxed text-muted">
                        The link may be incorrect, or the page may have moved. Let&apos;s get you back to your teams.
                    </p>
                    <Link
                        href="/"
                        className="group mt-6 inline-flex items-center gap-2 rounded-md bg-accent px-4 py-2.5 text-sm font-medium text-on-accent transition-colors hover:bg-accent/90 focus-visible:ring-2 focus-visible:ring-blue-300"
                    >
                        Return home
                        <PiArrowRight aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" size={16} />
                    </Link>
                </section>
            </div>
        </main>
    );
}
