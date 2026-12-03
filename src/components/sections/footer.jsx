import Image from "next/image";
import Link from "next/link";
import { PiGithubLogo, PiArrowUpRight } from "react-icons/pi";
import styles from "./landing.module.css";

export default function Footer({ signedIn = false }) {
    return (
        <footer className={styles.footer}>
            <div className={styles.footerMain}>
                <div className={styles.footerIntro}>
                    <Link href="/" className={styles.brand}>
                        <Image src="/TaskPilot-favicon.png" alt="" width={30} height={30} />
                        Team Tasks
                    </Link>
                    <p>A clear place for managers to organize teams, track work, and review progress.</p>
                </div>

                <nav className={styles.footerNav} aria-label="Footer navigation">
                    <div className={styles.footerGroup}>
                        <h2>Workspace</h2>
                        <Link href="/teams">Teams</Link>
                        <Link href="/work">Work</Link>
                        <Link href="/settings">Settings</Link>
                    </div>
                    <div className={styles.footerGroup}>
                        <h2>Product</h2>
                        <Link href="#features">Features</Link>
                        <Link href="#faq">FAQ</Link>
                    </div>
                    <div className={styles.footerGroup}>
                        <h2>Account</h2>
                        {signedIn ? (
                            <Link href="/teams">Open dashboard</Link>
                        ) : (
                            <>
                                <Link href="/auth/login">Sign in</Link>
                                <Link href="/auth/signup">Create account</Link>
                            </>
                        )}
                    </div>
                </nav>
            </div>

            <div className={styles.footerBottom}>
                <p>© {new Date().getFullYear()} Team Tasks. Built for managers.</p>
                <Link
                    href="https://github.com/manav437"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.footerSocial}
                    aria-label="Team Tasks on GitHub"
                >
                    <PiGithubLogo aria-hidden="true" />
                    <span>GitHub</span>
                    <PiArrowUpRight aria-hidden="true" />
                </Link>
            </div>
        </footer>
    );
}
