import figma from '@figma/code-connect';

import {Button} from '@sentry/scraps/button';

figma.connect(
  Button,
  'https://www.figma.com/design/eTJz6aPgudMY9E6mzyZU0B/%F0%9F%90%A6-Components?node-id=384%3A2119',
  {
    props: {
      priority: figma.enum('Priority', {
        default: 'default',
        primary: 'primary',
        danger: 'danger',
        warning: 'warning',
        transparent: 'transparent',
        link: 'link',
      }),
      size: figma.enum('Size', {
        zero: 'zero',
        xs: 'xs',
        sm: 'sm',
        md: 'md',
      }),
      text: figma.textContent('Children'),
    },
    example: ({priority, size, text, ...props}) => {
      return (
        <Button priority={priority} size={size} {...props}>
          {text}
        </Button>
      );
    },
  }
);
