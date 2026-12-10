import * as React from 'react';
const Link = React.forwardRef<HTMLAnchorElement, any>(function Link({ href, prefetch, replace, scroll, shallow, ...rest }, ref) {
  return <a ref={ref} href={typeof href === 'string' ? href : '#'} {...rest} />;
});
export default Link;
