import { useState } from "react";
import { PROFILE_DESTINATIONS, SIDEBAR_SECTIONS } from "./sidebarNavigation";

function SidebarIcon({ name, className = "" }) {
  const common = {
    className: `sidebar-icon ${className}`.trim(),
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };

  switch (name) {
    case "layout-dashboard":
      return <svg {...common}><rect x="3" y="3" width="8" height="8" rx="1.5" /><rect x="13" y="3" width="8" height="5" rx="1.5" /><rect x="13" y="10" width="8" height="11" rx="1.5" /><rect x="3" y="13" width="8" height="8" rx="1.5" /></svg>;
    case "calendar-days":
      return <svg {...common}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /><path d="M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01" /></svg>;
    case "calendar-check":
      return <svg {...common}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18M8 15l2 2 4-4" /></svg>;
    case "book-open":
      return <svg {...common}><path d="M12 7v14M3 5.5A2.5 2.5 0 0 1 5.5 3H12v18H5.5A2.5 2.5 0 0 0 3 23zM21 5.5A2.5 2.5 0 0 0 18.5 3H12v18h6.5A2.5 2.5 0 0 1 21 23z" /></svg>;
    case "file-text":
      return <svg {...common}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M8 13h8M8 17h8M8 9h1" /></svg>;
    case "sparkles":
      return <svg {...common}><path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8zM5 2l.6 1.4L7 4l-1.4.6L5 6l-.6-1.4L3 4l1.4-.6z" /></svg>;
    case "clipboard-check":
      return <svg {...common}><rect x="5" y="4" width="14" height="18" rx="2" /><path d="M9 4.5a3 3 0 0 1 6 0V6H9zM8 13l2.5 2.5L16 10" /></svg>;
    case "notebook-pen":
      return <svg {...common}><path d="M4 4a2 2 0 0 1 2-2h12v18H6a2 2 0 0 1-2-2zM4 6h3M4 11h3M4 16h3M10 7h4" /><path d="m12 15 5-5 2 2-5 5-3 1z" /></svg>;
    case "layers":
      return <svg {...common}><path d="m12 3 9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5" /></svg>;
    case "library-big":
      return <svg {...common}><path d="M4 4v16M8 4v16M12 5h8v14h-8zM12 9h8" /><path d="M2 4h4M6 20h4M14 12h4" /></svg>;
    case "chart-no-axes-combined":
      return <svg {...common}><path d="M3 3v18h18M7 14l4-4 4 3 6-7" /><path d="M17 6h4v4" /></svg>;
    case "user-round":
      return <svg {...common}><circle cx="12" cy="8" r="4" /><path d="M5 21a7 7 0 0 1 14 0" /></svg>;
    case "settings":
      return <svg {...common}><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.6.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.6-.9l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-1.9l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.6-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.6.9l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1-.1 1.8Z" /></svg>;
    case "circle-help":
      return <svg {...common}><circle cx="12" cy="12" r="9" /><path d="M9.6 9a2.5 2.5 0 1 1 4.7 1.2c-.8 1.1-2.3 1.3-2.3 3M12 17h.01" /></svg>;
    case "info":
      return <svg {...common}><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></svg>;
    default:
      return <svg {...common}><circle cx="12" cy="12" r="9" /></svg>;
  }
}

function Chevron({ expanded }) {
  return (
    <svg
      className={`sidebar-chevron${expanded ? " expanded" : ""}`}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path d="m5 6 3 3 3-3" />
    </svg>
  );
}

function CourseSelector({ subject, setSubject, subjects, collapsed }) {
  const code = subject.match(/\b\d{4}\b/)?.[0] || subject.slice(0, 3).toUpperCase();

  return (
    <div className={`sidebar-course${collapsed ? " compact" : ""}`}>
      {!collapsed && <label htmlFor="active-course">ACTIVE COURSE</label>}
      {collapsed && <span className="course-code" aria-hidden="true">{code}</span>}
      <select
        id="active-course"
        aria-label="Active course"
        title={subject}
        value={subject}
        onChange={(event) => setSubject(event.target.value)}
      >
        {subjects.map((course) => <option key={course} value={course}>{course}</option>)}
      </select>
      {!collapsed && <span className="sidebar-course-name">{subject}</span>}
      <Chevron expanded={false} />
    </div>
  );
}

function SidebarLink({ label, page, icon, active, collapsed, onNavigate }) {
  return (
    <button
      className={`sidebar-link${active ? " active" : ""}`}
      type="button"
      onClick={() => onNavigate(page)}
      aria-label={collapsed ? label : undefined}
      aria-current={active ? "page" : undefined}
      data-tooltip={label}
      title={collapsed ? label : undefined}
    >
      {icon && <SidebarIcon name={icon} />}
      <span className="sidebar-link-label">{label}</span>
    </button>
  );
}

function SidebarGroup({
  item,
  page,
  collapsed,
  onNavigate,
  open,
  onToggle,
}) {
  const children = item.children;
  const isActive = item.page === page || children?.some((child) => child.page === page);
  const expanded = open || children?.some((child) => child.page === page);
  const canExpand = Boolean(children?.length);

  return (
    <div className={`sidebar-group${isActive ? " has-active" : ""}`}>
      <div className="sidebar-group-row">
        <button
          className={`sidebar-link${isActive ? " active" : ""}`}
          type="button"
          onClick={() => (item.page ? onNavigate(item.page) : onToggle())}
          aria-label={collapsed ? item.label : undefined}
          aria-current={item.page === page ? "page" : undefined}
          data-tooltip={item.label}
          title={collapsed ? item.label : undefined}
        >
          <SidebarIcon name={item.icon} />
          <span className="sidebar-link-label">{item.label}</span>
        </button>
        {canExpand && (
          <button
            className="sidebar-group-toggle"
            type="button"
            onClick={onToggle}
            aria-label={`${expanded ? "Collapse" : "Expand"} ${item.label}`}
            aria-expanded={expanded}
            title={`${expanded ? "Collapse" : "Expand"} ${item.label}`}
          >
            <Chevron expanded={expanded} />
          </button>
        )}
      </div>
      {canExpand && expanded && (
        <div className="sidebar-subnav">
          {children.map((child) => (
            <SidebarLink
              key={child.page}
              label={child.label}
              page={child.page}
              icon={child.icon}
              active={page === child.page}
              collapsed={collapsed}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function AppSidebar({
  page,
  subject,
  setSubject,
  subjects,
  collapsed,
  onToggleCollapsed,
  mobileOpen,
  onCloseMobile,
  onNavigate,
  isAdmin,
  onLogout,
  sidebarRef,
}) {
  const [openGroups, setOpenGroups] = useState({});
  const activeProfilePage = PROFILE_DESTINATIONS.some((item) => item.page === page)
    || (isAdmin && page === "Admin Upload");
  const profileExpanded =
    Boolean(openGroups["Profile & Settings"]) || activeProfilePage;

  function toggleGroup(label) {
    setOpenGroups((groups) => ({ ...groups, [label]: !groups[label] }));
  }

  return (
    <aside
      ref={sidebarRef}
      className={`sidebar app-sidebar${collapsed ? " sidebar-collapsed" : ""}${mobileOpen ? " is-mobile-open" : ""}`}
      aria-label="Main sidebar"
      role={mobileOpen ? "dialog" : undefined}
      aria-modal={mobileOpen ? "true" : undefined}
    >
      <header className="sidebar-brand">
        <span className="sidebar-brand-mark" role="img" aria-label="Mentora AI">
          <SidebarIcon name="sparkles" />
        </span>
        <span className="sidebar-brand-copy">
          <strong>Mentora AI</strong>
          <small>Cambridge Learning Platform</small>
        </span>
        <button
          className="sidebar-collapse-button"
          type="button"
          onClick={onToggleCollapsed}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!collapsed}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d={collapsed ? "m7 4 6 6-6 6" : "m13 4-6 6 6 6"} />
          </svg>
        </button>
        {mobileOpen && (
          <button
            className="sidebar-mobile-close"
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation"
          >
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="m5 5 10 10M15 5 5 15" />
            </svg>
          </button>
        )}
      </header>

      <CourseSelector
        subject={subject}
        setSubject={setSubject}
        subjects={subjects}
        collapsed={collapsed}
      />

      <nav id="app-navigation" className="sidebar-navigation" aria-label="Learning navigation">
        {SIDEBAR_SECTIONS.map((section) => (
          <section className="sidebar-section" key={section.title} aria-label={section.title}>
            <h2 className="sidebar-section-heading">{section.title}</h2>
            <div className="sidebar-section-links">
              {section.items.map((item) => (
                item.children ? (
                  <SidebarGroup
                    key={item.label}
                    item={item}
                    page={page}
                    collapsed={collapsed}
                    onNavigate={onNavigate}
                    open={Boolean(openGroups[item.label])}
                    onToggle={() => toggleGroup(item.label)}
                  />
                ) : (
                  <SidebarLink
                    key={item.page}
                    label={item.label}
                    page={item.page}
                    icon={item.icon}
                    active={page === item.page}
                    collapsed={collapsed}
                    onNavigate={onNavigate}
                  />
                )
              ))}
            </div>
          </section>
        ))}
      </nav>

      <footer className="sidebar-footer">
        <div className="sidebar-profile-group">
          <div className="sidebar-group-row">
            <button
              className={`sidebar-link${activeProfilePage ? " active" : ""}`}
              type="button"
              onClick={() => onNavigate("Profile")}
              aria-label={collapsed ? "Profile & Settings" : undefined}
              aria-current={page === "Profile" ? "page" : undefined}
              data-tooltip="Profile & Settings"
              title={collapsed ? "Profile & Settings" : undefined}
            >
              <SidebarIcon name="user-round" />
              <span className="sidebar-link-label">Profile &amp; Settings</span>
            </button>
            <button
              className="sidebar-group-toggle"
              type="button"
              onClick={() => toggleGroup("Profile & Settings")}
              aria-label={`${profileExpanded ? "Collapse" : "Expand"} Profile & Settings`}
              aria-expanded={profileExpanded}
              title={`${profileExpanded ? "Collapse" : "Expand"} Profile & Settings`}
            >
              <Chevron expanded={profileExpanded} />
            </button>
          </div>
          {profileExpanded && (
            <div className="sidebar-subnav">
              {PROFILE_DESTINATIONS.map((destination) => (
                <SidebarLink
                  key={destination.page}
                  label={destination.label}
                  page={destination.page}
                  icon={destination.icon}
                  active={page === destination.page}
                  collapsed={collapsed}
                  onNavigate={onNavigate}
                />
              ))}
              {isAdmin && (
                <SidebarLink
                  label="Admin Upload"
                  page="Admin Upload"
                  icon="file-text"
                  active={page === "Admin Upload"}
                  collapsed={collapsed}
                  onNavigate={onNavigate}
                />
              )}
              <button
                className="sidebar-link sidebar-logout"
                type="button"
                onClick={onLogout}
                aria-label={collapsed ? "Log out" : undefined}
                data-tooltip="Log out"
                title={collapsed ? "Log out" : undefined}
              >
                <span className="sidebar-logout-icon" aria-hidden="true">↪</span>
                <span className="sidebar-link-label">Log out</span>
              </button>
            </div>
          )}
        </div>
      </footer>
    </aside>
  );
}
