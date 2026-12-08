import { Persona, ScrollArea } from '@mantine/core';
import { INITIALS_COLORS } from 'mantine-chat';
import React from 'react';
import { Member, members } from './community-chat-data';
import { text } from './community-chat-text';
import classes from './CommunityChat.module.css';

const online = (member: Member) => member.presence !== 'offline';

/** Moderators first, then everyone else who is online, then who is not */
const groups = [
  {
    id: 'moderator',
    label: text.roles.moderator,
    members: members.filter((member) => member.role === 'moderator' && online(member)),
  },
  {
    id: 'online',
    label: text.roles.online,
    members: members.filter((member) => member.role !== 'moderator' && online(member)),
  },
  {
    id: 'offline',
    label: text.roles.offline,
    members: members.filter((member) => !online(member)),
  },
];

/** The people of the server by role, each with their presence */
export function CommunityChatMembers() {
  return (
    <ScrollArea className={classes.members}>
      {groups.map((group) => (
        <section key={group.id} aria-labelledby={`community-chat-${group.id}`}>
          <h3 id={`community-chat-${group.id}`} className={classes.category}>
            {text.roleCount(group.label, group.members.length)}
          </h3>
          <ul className={classes.memberList}>
            {group.members.map((member) => (
              <li key={member.id}>
                <Persona
                  className={classes.member}
                  classNames={{ text: classes.memberText }}
                  size="sm"
                  name={member.name}
                  secondaryText={member.activity}
                  avatar={{
                    name: member.name,
                    color: 'initials',
                    allowedInitialsColors: INITIALS_COLORS,
                  }}
                  presence={member.presence}
                  labels={text.presence}
                  mod={{ role: online(member) ? member.role : undefined, offline: !online(member) }}
                />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </ScrollArea>
  );
}
