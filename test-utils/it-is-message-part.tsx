import { render } from '@mantine-tests/core';
import { MantineProvider } from '@mantine/core';
import { render as plainRender } from '@testing-library/react';
import React, { createRef } from 'react';
import { Message } from '../package/src/Message/Message';
import { getRenderError } from './get-render-error';
import { TestMessage, type TestMessageProps } from './test-message';

interface Options {
  /** The part, for example `Message.Quote` */
  component: React.ComponentType<any>;

  /** Its name without the package, for example `MessageQuote` */
  name: string;

  /** The Styles API selector of its element, as in `.mantine-Message-quote` */
  selector: string;
  refType: any;

  /** Props of a `Message` in which the part renders */
  messageProps: TestMessageProps;

  /** Props the part needs to render */
  props?: Record<string, unknown>;

  /** Puts the part where it belongs, for example in `Message.Actions`; in the `Message` itself by default */
  wrap?: (part: React.ReactNode) => React.ReactNode;

  /** `false` for a part that also works outside a `Message` */
  needsMessage?: boolean;
}

/**
 * What every compound part of `Message` does, as Mantine's own parts do: a display name, the
 * classes of `Message`, a ref, `className`, `style`, `classNames`, `styles` and the other props on
 * its element, default props from the theme, and an error outside a `Message`
 */
export function itIsMessagePart(options: Options) {
  const { component: Part, name, selector, messageProps, props, wrap = (part) => part } = options;
  const element = (container: HTMLElement) =>
    container.querySelector<HTMLElement>(`.mantine-Message-${selector}`)!;
  const ui = (partProps?: Record<string, unknown>) => (
    <TestMessage {...messageProps}>{wrap(<Part {...props} {...partProps} />)}</TestMessage>
  );

  it('has its display name and the classes of Message', () => {
    expect((Part as any).displayName).toBe(`mantine-chat/${name}`);
    expect((Part as any).classes).toBe(Message.classes);
  });

  it('passes ref, className, style and the other props to its element', () => {
    const ref = createRef<HTMLElement>();
    const { container } = render(
      ui({ ref, className: 'own-class', style: { opacity: 0.5 }, 'data-own': 'yes' })
    );
    expect(ref.current).toBeInstanceOf(options.refType);
    expect(ref.current).toBe(element(container));
    expect(ref.current).toHaveClass('own-class');
    expect(ref.current).toHaveStyle({ opacity: '0.5' });
    expect(ref.current).toHaveAttribute('data-own', 'yes');
  });

  it('supports classNames and styles of its own, and those of Message', () => {
    const { container } = render(
      <TestMessage {...messageProps} classNames={{ [selector]: 'from-message' }}>
        {wrap(
          <Part
            {...props}
            classNames={{ [selector]: 'from-part' }}
            styles={{ [selector]: { opacity: 0.25 } }}
          />
        )}
      </TestMessage>
    );
    expect(element(container)).toHaveClass('from-message', 'from-part');
    expect(element(container)).toHaveStyle({ opacity: '0.25' });
  });

  it('takes default props from the theme', () => {
    const theme = { components: { [name]: { defaultProps: { 'data-from-theme': 'yes' } } } };
    const { container } = plainRender(<MantineProvider theme={theme}>{ui()}</MantineProvider>);
    expect(element(container)).toHaveAttribute('data-from-theme', 'yes');
  });

  if (options.needsMessage !== false) {
    it('throws outside a Message', () => {
      expect(getRenderError(<Part {...props} />)).toEqual(
        new Error('Message component was not found in the tree')
      );
    });
  }
}
