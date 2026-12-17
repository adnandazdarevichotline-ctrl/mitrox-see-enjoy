import React from "react";

interface ImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fittingType?: "fill" | "contain";
}

export function Image({ fittingType = "fill", className = "", alt = "", ...props }: ImageProps) {
  const fitClass = fittingType === "contain" ? "object-contain" : "object-cover";
  return <img alt={alt} className={`${fitClass} ${className}`.trim()} {...props} />;
}
