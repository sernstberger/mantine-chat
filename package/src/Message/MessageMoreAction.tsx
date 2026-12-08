import { factory, useProps } from '@mantine/core';
import { useMergedRef } from '@mantine/hooks';
import React, { use } from 'react';
import { classes } from './Message.classes';
import { type MessageContextValue, useMessageContext } from './Message.context';
import { ActionsMenuPropsContext, useActionsDisplay } from './MessageAction';
import { MessageActionsMenu } from './MessageActionsMenu';
import { MessageDeleteAction } from './MessageDeleteAction';
import { MessageEditAction } from './MessageEditAction';
import type { MessageBuiltInActionFactory, MessageMoreActionProps } from './built-in-action';

const isNothing = (node: React.ReactNode) => node === null || node === undefined || node === false;

/** What the More menu holds: `renderMenu`, or Edit and Delete where they apply */
export function getMenuContent(ctx: MessageContextValue): React.ReactNode {
  if (ctx.renderMenu) {
    return ctx.renderMenu({ message: ctx.message });
  }

  return ctx.editable || ctx.deletable ? (
    <>
      <MessageEditAction />
      <MessageDeleteAction />
    </>
  ) : null;
}

/** The "More actions" button and its menu; inside a menu its items follow the others */
export const MessageMoreAction = factory<MessageBuiltInActionFactory<MessageMoreActionProps>>(
  (_props) => {
    const { children, ref, ...others } = useProps('MessageMoreAction', null, _props);
    const ctx = useMessageContext();
    const inMenu = useActionsDisplay() === 'menu';
    const mergedRef = useMergedRef(ref, ctx.focusRef);
    const menuProps = use(ActionsMenuPropsContext);
    const content = children ?? getMenuContent(ctx);

    if (isNothing(content)) {
      return null;
    }

    return inMenu ? (
      content
    ) : (
      <MessageActionsMenu menuProps={menuProps} {...others} ref={mergedRef}>
        {content}
      </MessageActionsMenu>
    );
  }
);

MessageMoreAction.displayName = 'mantine-chat/MessageMoreAction';
MessageMoreAction.classes = classes;
