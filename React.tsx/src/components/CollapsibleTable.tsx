import { useEffect, useState } from 'react';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Collapse from '@mui/material/Collapse';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import ForumIcon from '@mui/icons-material/Forum';
import logo2 from '../assets/SwimmingPool/logo2.png';
import { getCommentAndReply, updateReplyStatusOfComment } from '../api/api';
import { LoadingState, ServerErrorState, SignInRequiredState, StateView } from './common/StateViews';

interface Comment {
  _id?: string;
  content: string;
  date: string;
  status?: string;
  statusReply: string;
  reply?: string;
}

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  const day = date.getDate().toString().padStart(2, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0'); // Note: Months are 0-indexed
  const year = date.getFullYear().toString().slice(-2);
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');

  return `${day}/${month}/${year} ${hours}:${minutes}`;
};

function MessageCard({ row }: { row: Comment }) {
  const [open, setOpen] = useState(false);
  const [isNew, setIsNew] = useState(row.statusReply === 'new');

  const handleToggle = async () => {
    setOpen(!open);
    if (!open && isNew) {
      const resStatus = await updateReplyStatusOfComment(row._id);
      if (resStatus === 200) {
        row.statusReply = 'old';
        setIsNew(false);
      }
    }
  };

  const status = row.reply
    ? (isNew ? { label: 'New reply', color: 'error' as const } : { label: 'Replied', color: 'success' as const })
    : row.status === 'old'
      ? { label: 'Seen', color: 'info' as const }
      : { label: 'Sent', color: 'default' as const };

  return (
    <Box
      sx={{
        p: 2.5,
        borderRadius: 3,
        border: 1,
        borderColor: isNew ? 'primary.light' : 'divider',
        bgcolor: (t) => (isNew ? alpha(t.palette.primary.main, 0.03) : 'background.paper'),
      }}
    >
      <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1} sx={{ mb: 1 }}>
        <Typography variant="caption" color="text.secondary">{formatDate(row.date)}</Typography>
        <Chip size="small" label={status.label} color={status.color} variant={status.color === 'default' ? 'outlined' : 'filled'} />
      </Stack>
      <Typography sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{row.content}</Typography>

      {row.reply && (
        <>
          <Button
            size="small"
            onClick={handleToggle}
            endIcon={open ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
            sx={{ mt: 1.5, ml: -1 }}
          >
            {open ? 'Hide reply' : 'Show reply'}
          </Button>
          <Collapse in={open} timeout="auto" unmountOnExit>
            <Stack
              direction="row"
              spacing={1.5}
              sx={{ mt: 1.5, p: 2, borderRadius: 2.5, bgcolor: (t) => alpha(t.palette.primary.main, 0.06) }}
            >
              <Avatar src={logo2} alt="Paradise Pool" sx={{ width: 32, height: 32 }} />
              <Box>
                <Typography variant="subtitle2" color="primary.main">Paradise Pool</Typography>
                <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>{row.reply}</Typography>
              </Box>
            </Stack>
          </Collapse>
        </>
      )}
    </Box>
  );
}

// The signed-in user's messages to the pool, with the pool's replies.
export default function CollapsibleTable({ onNewMessage }: { onNewMessage?: () => void }) {
  const [list, setList] = useState<Comment[] | null>(null);
  const [status, setStatus] = useState<number | undefined>(0);

  const fetchComments = async () => {
    setList(null);
    const res = await getCommentAndReply();
    setStatus(res[0]);
    setList(res[0] === 200 && Array.isArray(res[1]) ? res[1] : []);
  };

  useEffect(() => {
    fetchComments();
  }, []);

  if (list === null) return <LoadingState compact label="Loading your messages…" />;
  if (status === 401) return <SignInRequiredState compact message="Sign in to see your messages and our replies." />;
  if (status !== 200) return <ServerErrorState compact onRetry={fetchComments} />;
  if (list.length === 0) {
    return (
      <StateView
        compact
        icon={<ForumIcon />}
        title="No messages yet"
        message="When you send us a message, it shows up here together with our reply."
        actionLabel={onNewMessage ? 'Write a message' : undefined}
        onAction={onNewMessage}
      />
    );
  }

  const sorted = [...list].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <Stack spacing={1.5}>
      {sorted.map((row, index) => (
        <MessageCard key={row._id ?? index} row={row} />
      ))}
    </Stack>
  );
}
