import DitherBackground from "@/components/auth/dither-background";
import styles from "@/components/auth/auth-panel.module.css";

export default function AuthLayout({ children }) {
    return (
        <div className={styles.authLayout}>
            <DitherBackground className={styles.background} pixelSize={2} />
            {children}
        </div>
    );
}
