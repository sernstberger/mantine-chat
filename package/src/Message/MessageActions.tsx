import {
  ActionIcon,
  Box,
  BoxProps,
  CompoundStylesApiProps,
  CopyButton,
  ElementProps,
  factory,
  Factory,
  Menu,
  useProps,
} from '@mantine/core';
import React from 'react';
import { getMessageText } from '../utils/message';
import classes from './Message.module.css';
import { useMessageContext } from './Message.context';
import { CheckIcon, CopyIcon, DotsIcon, EditIcon, ReplyIcon, TrashIcon } from './Message.icons';
import { MessageReactButton } from './MessageReactButton';

export interface MessageActionsProps
  extends BoxProps, CompoundStylesApiProps<MessageActionsFactory>, ElementProps<'div'> {}

export type MessageActionsFactory = Factory<{
  props: MessageActionsProps;
  ref: HTMLDivElement;
  stylesNames: 'actions';
  compound: true;
}>;

/** Edit and Delete of an own message, behind the "More actions" button */
function MoreMenu({ canEdit }: { canEdit: boolean }) {
  const ctx = useMessageContext();
  const { labels, unstyled } = ctx;

  return (
    <Menu position="bottom-end" unstyled={unstyled}>
      <Menu.Target>
        <ActionIcon
          ref={ctx.moreRef}
          variant="subtle"
          color="gray"
          size="sm"
          unstyled={unstyled}
          aria-label={labels.more}
          {...ctx.getStyles('action')}
        >
          <DotsIcon />
        </ActionIcon>
      </Menu.Target>
      <Menu.Dropdown>
        {canEdit && (
          <Menu.Item leftSection={<EditIcon />} onClick={() => ctx.setEditing(true)}>
            {labels.edit}
          </Menu.Item>
        )}
        {ctx.onDelete && (
          <Menu.Item
            color="red"
            leftSection={<TrashIcon />}
            onClick={() => ctx.onDelete!(ctx.message)}
          >
            {labels.delete}
          </Menu.Item>
        )}
      </Menu.Dropdown>
    </Menu>
  );
}

/** The action bar, shown while the message is hovered or has focus: Reply, React, Copy, and a menu with Edit and Delete on own messages */
export const MessageActions = factory<MessageActionsFactory>((_props) => {
  const { classNames, className, style, styles, vars, ...others } = useProps(
    'MessageActions',
    null,
    _props
  );
  const ctx = useMessageContext();
  const { message, labels, unstyled, getStyles } = ctx;
  const text = getMessageText(message);
  const canEdit = Boolean(ctx.onEdit && text);
  const withMenu = ctx.own && (canEdit || Boolean(ctx.onDelete));
  const withCopy = Boolean(ctx.withCopyButton && text);
  const button = { variant: 'subtle', color: 'gray', size: 'sm', unstyled, ...getStyles('action') };

  if (message.deleted || ctx.editing || !(ctx.onReply || ctx.onReact || withCopy || withMenu)) {
    return null;
  }

  return (
    <Box {...getStyles('actions', { className, style, classNames, styles })} {...others}>
      {ctx.onReply && (
        <ActionIcon {...button} aria-label={labels.reply} onClick={() => ctx.onReply!(message)}>
          <ReplyIcon />
        </ActionIcon>
      )}
      {ctx.onReact && <MessageReactButton />}
      {withCopy && (
        <CopyButton value={text}>
          {({ copied, copy }) => (
            <ActionIcon
              {...button}
              aria-label={copied ? labels.copied : labels.copy}
              mod={{ copied }}
              onClick={copy}
            >
              {copied ? <CheckIcon /> : <CopyIcon />}
            </ActionIcon>
          )}
        </CopyButton>
      )}
      {withMenu && <MoreMenu canEdit={canEdit} />}
    </Box>
  );
});

MessageActions.displayName = 'MessageActions';
MessageActions.classes = classes;
