export default function PillBadge({ 
  label, 
  type = 'default', // success, warning, info, danger, highlight
  className = ''
}) {
  const getStyles = () => {
    switch (type) {
      case 'success':
        return 'bg-mist/40 text-moss border border-moss/10';
      case 'warning':
        return 'bg-sun/10 text-bark border border-sun/20';
      case 'info':
        return 'bg-sky/10 text-sky border border-sky/20';
      case 'danger':
        return 'bg-ember/10 text-ember border border-ember/20';
      case 'accent':
        return 'bg-sage/10 text-forest border border-sage/20';
      default:
        return 'bg-black/5 text-bark/80 border border-black/5';
    }
  };

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-pill text-[10px] font-semibold tracking-wide uppercase ${getStyles()} ${className}`}>
      {label}
    </span>
  );
}
