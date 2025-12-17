export const classNames = (
  base: string,
  classes?: Record<string, boolean | undefined>
): string => {
  if (!classes) return base;
  
  const additionalClasses = Object.entries(classes)
    .filter(([_, condition]) => condition)
    .map(([className]) => className)
    .join(" ");
  
  return additionalClasses ? `${base} ${additionalClasses}` : base;
};

