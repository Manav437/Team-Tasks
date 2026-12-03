"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { PiBriefcase, PiGearSix, PiList, PiSignOut, PiUsersThree, PiX } from "react-icons/pi";
import ConfirmModal from "./confirm-modal";
import ThemeSwitch from "./theme-switch";

const navLinks = [
    { href: "/teams", label: "Teams", icon: PiUsersThree },
    { href: "/work", label: "Work", icon: PiBriefcase },
    { href: "/settings", label: "Settings", icon: PiGearSix },
];

const focusRing = "focus-visible:ring-2 focus-visible:ring-blue-300";

function Brand({ onClick, compact = false }) {
    return (
        <Link href="/" onClick={onClick} className={`flex w-fit items-center ${compact ? "gap-1.5" : "gap-2.5"} rounded-md ${focusRing}`}>
            <Image src="/TaskPilot-favicon.png" alt="" width={compact ? 24 : 30} height={compact ? 24 : 30} className="shrink-0 object-contain" />
            <span className="text-base font-semibold tracking-tight text-ink">Team Tasks</span>
        </Link>
    );
}


function Avatar({ src, name }) {
    const [failed, setFailed] = useState(false);
    const initials = name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();

    return (
        <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-raised text-xs font-medium text-muted">
            {src && !failed ? (
                <Image src={src} alt="" width={32} height={32} className="h-full w-full object-cover" onError={() => setFailed(true)} />
            ) : initials}
        </span>
    );
}

function Navigation({ pathname, onNavigate }) {
    return (
        <nav aria-label="Main navigation" className="flex-1 space-y-1 px-3 py-5">
            {navLinks.map(({ href, label, icon: Icon }) => {
                const active = pathname === href || pathname.startsWith(`${href}/`);
                return (
                    <Link
                        key={href}
                        href={href}
                        onClick={onNavigate}
                        aria-current={active ? "page" : undefined}
                        className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors ${focusRing} ${active
                            ? "bg-raised font-medium text-ink"
                            : "text-muted hover:bg-raised hover:text-ink"
                            }`}
                    >
                        <Icon size={18} aria-hidden="true" />
                        {label}
                    </Link>
                );
            })}
        </nav>
    );
}

function Account({ name, email, image, onSignOut, desktop = false }) {
    return (
        <div className={desktop ? "mx-3 flex-shrink-0 border-t border-line py-4" : "mx-4 border-t border-line py-4"}>

            <div className={desktop ? "flex min-w-0 items-center gap-2.5 rounded-[var(--app-radius)] border border-line bg-canvas p-2.5" : "flex items-center gap-2.5 px-1 py-1"}>
                <Avatar key={image || "initials"} src={image} name={name} />
                <div className="min-w-0">
                    {desktop ? (
                        email ? <p className="truncate text-xs text-muted" title={email}>{email}</p> : null
                    ) : (
                        <>
                            <p className="truncate text-sm font-medium text-ink" title={name}>{name}</p>
                            {email && <p className="mt-0.5 truncate text-xs text-muted" title={email}>{email}</p>}
                        </>
                    )}
                </div>
            </div>
            <button
                type="button"
                className={desktop ? "mt-[9px] flex min-h-[37px] w-full cursor-pointer items-center justify-center gap-2 rounded-[var(--app-radius)] border border-line bg-transparent px-3 py-2 text-xs text-muted transition-colors hover:border-danger-border hover:bg-danger-bg hover:text-danger focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--app-focus)] focus-visible:outline-offset-[3px] motion-reduce:transition-none" : `mt-3 flex w-full cursor-pointer items-center gap-2.5 rounded-md px-2 py-2 text-sm text-muted transition-colors hover:bg-danger-bg hover:text-danger ${focusRing}`}
                onClick={onSignOut}
            >
                <PiSignOut size={17} aria-hidden="true" />
                Sign out
            </button>
        </div>
    );
}

export function Sidebar() {
    const pathname = usePathname();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [signOutOpen, setSignOutOpen] = useState(false);
    const dialogRef = useRef(null);
    const { data: session } = useSession();
    const name = session?.user?.name || session?.user?.email?.split("@")[0] || "User";
    const email = session?.user?.email;
    const image = session?.user?.image;
    const closeSidebar = () => setSidebarOpen(false);

    useEffect(() => {
        if (!sidebarOpen) return;

        const dialog = dialogRef.current;
        dialog.showModal();
        const desktop = window.matchMedia("(min-width: 768px)");
        const handleResize = () => {
            if (desktop.matches) setSidebarOpen(false);
        };
        handleResize();
        desktop.addEventListener("change", handleResize);

        return () => {
            desktop.removeEventListener("change", handleResize);
            dialog.close();
        };
    }, [sidebarOpen]);

    return (
        <>
            <aside className="sticky top-0 hidden h-dvh w-56 shrink-0 self-start flex-col overflow-y-auto bg-panel md:my-2 md:ml-2 md:flex md:h-[calc(100dvh-16px)] md:rounded-2xl md:border md:[border-color:var(--app-panel)] md:[box-shadow:0_3px_12px_var(--app-shadow)] md:isolate">
                <div className="border-b border-line px-6 py-5">
                    <Brand compact />
                </div>
                <Navigation pathname={pathname} />
                {/* <div className="px-4 pb-4"><ThemeSwitch /></div>*/}
                <Account name={name} email={email} image={image} onSignOut={() => setSignOutOpen(true)} desktop />
            </aside>

            <header className="fixed inset-x-2 top-2 z-50 flex h-14 items-center justify-between gap-2 rounded-xl border border-line bg-panel px-3 shadow-sm md:hidden">
                <button
                    type="button"
                    aria-label="Open navigation"
                    aria-expanded={sidebarOpen}
                    aria-controls="mobile-sidebar"
                    className={`flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted transition-colors hover:bg-raised hover:text-ink ${focusRing}`}
                    onClick={() => setSidebarOpen(true)}
                >
                    <PiList size={21} />
                </button>
                <Link href="/" aria-label="Team Tasks home" className={`flex h-10 w-10 items-center justify-center rounded-md ${focusRing}`}>
                    <Image src="/TaskPilot-favicon.png" alt="" width={30} height={30} className="object-contain" />
                </Link>
                <ThemeSwitch />
            </header>

            <dialog
                ref={dialogRef}
                id="mobile-sidebar"
                aria-label="Navigation"
                onClose={closeSidebar}
                onClick={(event) => {
                    if (event.target === event.currentTarget) closeSidebar();
                }}
                className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none border-0 bg-transparent p-0 backdrop:bg-slate-900/30"
            >
                <div className="m-2 flex h-[calc(100dvh-1rem)] w-72 max-w-[calc(100vw-1rem)] flex-col overflow-y-auto rounded-2xl border border-line bg-panel shadow-xl">
                    <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-4">
                        <Brand compact onClick={closeSidebar} />
                        <button
                            type="button"
                            aria-label="Close navigation"
                            className={`flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted transition-colors hover:bg-raised hover:text-ink ${focusRing}`}
                            onClick={closeSidebar}
                        >
                            <PiX size={21} />
                        </button>
                    </div>
                    <Navigation pathname={pathname} onNavigate={closeSidebar} />
                    {/* <div className="px-4 pb-4"><ThemeSwitch /></div>*/}
                    <Account name={name} email={email} image={image} onSignOut={() => setSignOutOpen(true)} />
                </div>
            </dialog>
            <ConfirmModal
                open={signOutOpen}
                title="Sign out?"
                description="You’ll need to sign in again to access your workspace."
                confirmLabel="Sign out"
                pendingLabel="Signing out…"
                onConfirm={() => signOut({ callbackUrl: "/auth/login" })}
                onClose={() => setSignOutOpen(false)}
            />
        </>
    );
}
