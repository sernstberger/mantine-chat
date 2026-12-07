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
import { IconTooltip } from '../utils/IconTooltip';
import { canRegenerate, getMessageText } from '../utils/message';
import { classes } from './Message.classes';
import { type MessageContextValue, useMessageContext } from './Message.context';
import {
  CheckIcon,
  CopyIcon,
  DotsIcon,
  EditIcon,
  RegenerateIcon,
  ReplyIcon,
  TrashIcon,
} from './Message.icons';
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
      <IconTooltip label={labels.more} unstyled={unstyled}>
        <Menu.Target>
          <ActionIcon
            ref={ctx.moreRef}
            variant="subtle"
            color="gray"
            size="md"
            unstyled={unstyled}
            aria-label={labels.more}
            {...ctx.getStyles('action')}
          >
            <DotsIcon />
          </ActionIcon>
        </Menu.Target>
      </IconTooltip>
      <Menu.Dropdown>
        {canEdit && (
          <Menu.Item leftSection={<EditIcon />} onClick={() => ctx.setEditing(true)}>
            {labels.edit}
          </Menu.Item>
        )}
        {ctx.onDelete && (
          <Menu.Item
            // Not `color="red"`: the red of Menu.Item is below 4.5:1 on the dropdown
            c="light-dark(var(--mantine-color-red-9), var(--mantine-color-red-4))"
            leftSection={<TrashIcon />}
            onClick={() => {
              ctx.onDelete!(ctx.message);
              ctx.announce(labels.deleted);
            }}
          >
            {labels.delete}
          </Menu.Item>
        )}
      </Menu.Dropdown>
    </Menu>
  );
}

/** Which actions the bar of a message holds; a deleted message and one that is edited have none */
function getActions(ctx: MessageContextValue) {
  const { message } = ctx;
  const text = getMessageText(message);
  const canEdit = Boolean(ctx.onEdit && text);
  const withMenu = ctx.own && (canEdit || Boolean(ctx.onDelete));
  const withCopy = Boolean(ctx.withCopyButton && text);
  const withRegenerate = Boolean(ctx.onRegenerate && canRegenerate(message));
  const empty = !(ctx.onReply || ctx.onReact || withCopy || withRegenerate || withMenu);
  const hidden = Boolean(message.deleted) || ctx.editing || empty;
  return { text, canEdit, withMenu, withCopy, withRegenerate, hidden };
}

/** The action bar, shown while the message is hovered or has focus: Reply, React, Copy, Regenerate on an assistant answer, and a menu with Edit and Delete on own messages */
export const MessageActions = factory<MessageActionsFactory>((_props) => {
  const { classNames, className, style, styles, vars, ...others } = useProps(
    'MessageActions',
    null,
    _props
  );
  const ctx = useMessageContext();
  const { message, labels, unstyled, getStyles } = ctx;
  const { text, canEdit, withMenu, withCopy, withRegenerate, hidden } = getActions(ctx);
  const button = { variant: 'subtle', color: 'gray', size: 'md', unstyled, ...getStyles('action') };

  if (hidden) {
    return null;
  }

  return (
    <Box
      mod={{ pinned: withRegenerate }}
      {...getStyles('actions', { className, style, classNames, styles })}
      {...others}
    >
      {ctx.onReply && (
        <IconTooltip label={labels.reply} unstyled={unstyled}>
          <ActionIcon {...button} aria-label={labels.reply} onClick={() => ctx.onReply!(message)}>
            <ReplyIcon />
          </ActionIcon>
        </IconTooltip>
      )}
      {ctx.onReact && <MessageReactButton />}
      {withCopy && (
        <CopyButton value={text}>
          {({ copied, copy }) => (
            <IconTooltip label={copied ? labels.copied : labels.copy} unstyled={unstyled}>
              <ActionIcon
                {...button}
                aria-label={copied ? labels.copied : labels.copy}
                mod={{ copied }}
                onClick={() => {
                  copy();
                  ctx.announce(labels.copied);
                }}
              >
                {copied ? <CheckIcon /> : <CopyIcon />}
              </ActionIcon>
            </IconTooltip>
          )}
        </CopyButton>
      )}
      {withRegenerate && (
        <IconTooltip label={labels.regenerate} unstyled={unstyled}>
          <ActionIcon
            {...button}
            aria-label={labels.regenerate}
            onClick={() => ctx.onRegenerate!(message)}
          >
            <RegenerateIcon />
          </ActionIcon>
        </IconTooltip>
      )}
      {withMenu && <MoreMenu canEdit={canEdit} />}
    </Box>
  );
});

MessageActions.displayName = 'MessageActions';
MessageActions.classes = classes;
