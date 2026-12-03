import Link from "next/link";
import styles from "./dashboard.module.css";

export default function PageHeader({ title, description, section, actions, actionsClassName = "", badge, parent, titleAction }) {
    return <header className={styles.header}>
        <div className={styles.breadcrumb}>
            <span>Workspace</span>
            <span aria-hidden="true">/</span>
            {parent && <><Link href={parent.href} className="hover:text-ink hover:underline underline-offset-4">{parent.label}</Link><span aria-hidden="true">/</span></>}
            <span>{section || title}</span>
            {badge && <span className={styles.badge}>
                {badge}
            </span>}
        </div>
        <div className={styles.headingRow}>
            <div className={styles.heading}>
                <div className="flex items-center justify-between gap-3">
                    <h1>{title}</h1>
                    {titleAction}
                </div>
                {/* <p>{description}</p>*/}
            </div>
            {actions && <div className={`flex w-full flex-wrap items-center gap-2.5 md:w-auto ${actionsClassName}`}>{actions}</div>}
        </div>
    </header>;
}
