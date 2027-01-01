export function describeActivity({ asked, saved, mistakes }) {
  return [
    asked && `${asked} asked`,
    saved && `${saved} saved`,
    mistakes && `${mistakes} ${mistakes === 1 ? "mistake" : "mistakes"}`,
  ]
    .filter(Boolean)
    .join(" · ");
}
