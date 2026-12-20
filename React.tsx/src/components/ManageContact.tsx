import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Collapse from '@mui/material/Collapse';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import ForumIcon from '@mui/icons-material/Forum';
import ReplyIcon from '@mui/icons-material/Reply';
import SendIcon from '@mui/icons-material/Send';
import TaskAltIcon from '@mui/icons-material/TaskAlt';
import MarkEmailReadIcon from '@mui/icons-material/MarkEmailRead';
import { useEffect, useMemo, useState } from 'react';
import { getComments, replyComment, updateComment } from '../api/api';
import { useNavigate } from 'react-router-dom';
import PageHeader from './common/PageHeader';
import { LoadingState, ServerErrorState, StateView } from './common/StateViews';
import { courseTypeColors } from './common/courseVisuals';


interface Comment {
    _id: string;
    content: string;
    date: string;
    status: string;
    user: {
        address: string;
        email: string;
        firstName: string;
        lastName: string;
        password: string;
        phone: string;
        role: string;
    };
    showNewChip: boolean;
    reply: string;
    isSubmit: boolean;
}

type Filter = 'new' | 'pending' | 'all';

const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0'); // Note: Months are 0-indexed
    const year = date.getFullYear().toString().slice(-2);
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');

    return `${day}/${month}/${year} ${hours}:${minutes}`;
};

// A steady avatar colour per person, from the first letter of their name.
const avatarColor = (letter: string | undefined) =>
    courseTypeColors[((letter || '?').charCodeAt(0)) % courseTypeColors.length];

export default function ManageContact() {
    const [error, setError] = useState(false);
    // null while loading
    const [comment, setComment] = useState<Comment[] | null>(null);
    const [selectedCommentId, setSelectedCommentId] = useState<string | null>(null); // Track the selected comment
    const nav = useNavigate();
    const [replyContent, setReplyContent] = useState(''); // Add replyContent state
    const [sending, setSending] = useState(false);
    const [filter, setFilter] = useState<Filter>('all');
    const handleReplyChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setReplyContent(event.target.value);
    };

    const fetchDetails = async () => {
        setError(false);
        setComment(null);
        const res = await getComments();
        switch (res[0]) {
            case 200: {
                // Comments the admin has not opened yet get a "new" chip
                const initialComments = res[1].map((c: Comment) => ({ ...c, showNewChip: c.status == 'new' }));
                setComment(initialComments);
                break;
            }
            case 401:
                nav("/");
                break;
            default:
                setError(true);
                setComment([]);
                break;
        }
    };

    useEffect(() => {
        fetchDetails();
    }, []);


    async function handleStatus(commentId: string): Promise<void> {
        const resStatus = await updateComment(commentId);

        switch (resStatus) {
            case 200:
                setComment((prev) => (prev ?? []).map((c: Comment) =>
                    c._id === commentId ? { ...c, showNewChip: false } : c
                ));
                break;

            default:
                break;
        }
    }

    const handleCommentIconClick = (commentId: string) => {
        setReplyContent('');
        setSelectedCommentId(prevId => (prevId === commentId ? null : commentId));
    };


    const handleSubmit = async (commentId: string) => {
        if (replyContent && comment) {
            const updatedComments = comment.map((c: Comment) => {
                if (c._id === commentId) {
                    return {
                        ...c,
                        showNewChip: false,
                        reply: replyContent,
                        isSubmit: true,
                    };
                }
                return c;
            });

            setSending(true);
            const resStatus = await replyComment(replyContent, commentId);
            setSending(false);

            if (resStatus === 200) {
                setComment(updatedComments);
                setSelectedCommentId(null);
                setReplyContent('');
            }
        }
    }

    const counts = useMemo(() => {
        const list = comment ?? [];
        return {
            new: list.filter((c) => c.showNewChip).length,
            pending: list.filter((c) => !c.reply && !c.isSubmit).length,
            all: list.length,
        };
    }, [comment]);

    const visible = useMemo(() => {
        const list = [...(comment ?? [])].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        if (filter === 'new') return list.filter((c) => c.showNewChip);
        if (filter === 'pending') return list.filter((c) => !c.reply && !c.isSubmit);
        return list;
    }, [comment, filter]);

    const tabLabel = (text: string, count: number) => (
        <Stack direction="row" spacing={1} alignItems="center">
            <span>{text}</span>
            <Chip size="small" label={count} sx={{ height: 20, fontSize: 12 }} />
        </Stack>
    );

    return (
        <>
            <PageHeader
                icon={<ForumIcon />}
                title="Messages"
                subtitle="Read messages from swimmers and reply to them."
            />
            <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
                {comment !== null && !error && comment.length > 0 && (
                    <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 1 }}>
                        <Tabs value={filter} onChange={(_e, v) => setFilter(v)} variant="scrollable" allowScrollButtonsMobile aria-label="Filter messages">
                            <Tab value="all" label={tabLabel('All', counts.all)} />
                            <Tab value="new" label={tabLabel('New', counts.new)} />
                            <Tab value="pending" label={tabLabel('Awaiting reply', counts.pending)} />
                        </Tabs>
                    </Box>
                )}

                {comment === null ? (
                    <LoadingState label="Loading messages…" />
                ) : error ? (
                    <ServerErrorState onRetry={fetchDetails} />
                ) : comment.length === 0 ? (
                    <StateView
                        icon={<MarkEmailReadIcon />}
                        tone="success"
                        title="All caught up"
                        message="There are no messages from swimmers yet."
                        actionLabel="Back to management"
                        actionTo="/management"
                    />
                ) : visible.length === 0 ? (
                    <StateView compact icon={<TaskAltIcon />} tone="success" title="Nothing here" message="No messages match this filter." />
                ) : (
                    <Stack divider={<Box sx={{ borderTop: 1, borderColor: 'divider' }} />}>
                        {visible.map((value: Comment) => {
                            const name = `${value.user?.firstName ?? ''} ${value.user?.lastName ?? ''}`.trim() || 'Unknown';
                            const answered = Boolean(value.isSubmit || value.reply);
                            const open = !answered && selectedCommentId === value._id;
                            return (
                                <Box
                                    key={value._id}
                                    sx={{
                                        p: { xs: 2, sm: 2.5 },
                                        bgcolor: (t) => (value.showNewChip ? alpha(t.palette.primary.main, 0.03) : 'transparent'),
                                    }}
                                >
                                    <Stack direction="row" spacing={2} alignItems="flex-start">
                                        <Avatar sx={{ bgcolor: avatarColor(value.user?.firstName?.[0]), fontWeight: 700 }}>
                                            {(value.user?.firstName?.[0] || '?').toUpperCase()}
                                        </Avatar>
                                        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                                            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                                                <Typography sx={{ fontWeight: 700 }}>{name}</Typography>
                                                {value.showNewChip && <Chip size="small" color="error" label="New" />}
                                                {answered && <Chip size="small" color="success" variant="outlined" icon={<TaskAltIcon />} label="Replied" />}
                                                <Typography variant="caption" color="text.secondary" sx={{ ml: 'auto !important' }}>
                                                    {formatDate(value.date)}
                                                </Typography>
                                            </Stack>
                                            {value.user?.email && (
                                                <Typography variant="body2" color="text.secondary">{value.user.email}</Typography>
                                            )}
                                            <Typography
                                                onClick={() => value.showNewChip && handleStatus(value._id)}
                                                sx={{ mt: 1, whiteSpace: 'pre-wrap', wordBreak: 'break-word', cursor: value.showNewChip ? 'pointer' : 'default' }}
                                                title={value.showNewChip ? 'Click to mark as read' : undefined}
                                            >
                                                {value.content}
                                            </Typography>

                                            {value.reply && (
                                                <Box sx={{ mt: 1.5, p: 1.5, borderRadius: 2.5, bgcolor: (t) => alpha(t.palette.primary.main, 0.06) }}>
                                                    <Typography variant="caption" color="primary.main" sx={{ fontWeight: 700 }}>Your reply</Typography>
                                                    <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>{value.reply}</Typography>
                                                </Box>
                                            )}

                                            <Stack direction="row" spacing={1} sx={{ mt: 1.5 }}>
                                                {!answered && (
                                                    <Button size="small" variant={open ? 'contained' : 'outlined'} startIcon={<ReplyIcon />} onClick={() => handleCommentIconClick(value._id)}>
                                                        Reply
                                                    </Button>
                                                )}
                                                {value.showNewChip && (
                                                    <Button size="small" color="inherit" onClick={() => handleStatus(value._id)}>
                                                        Mark as read
                                                    </Button>
                                                )}
                                            </Stack>

                                            <Collapse in={open} unmountOnExit>
                                                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} alignItems={{ sm: 'flex-start' }} sx={{ mt: 1.5 }}>
                                                    <TextField
                                                        required
                                                        fullWidth
                                                        multiline
                                                        minRows={2}
                                                        id={`reply-${value._id}`}
                                                        label={`Reply to ${value.user?.firstName ?? 'this swimmer'}`}
                                                        name="REPLY"
                                                        autoFocus
                                                        value={replyContent}
                                                        onChange={handleReplyChange}
                                                    />
                                                    <Button
                                                        onClick={() => handleSubmit(value._id)}
                                                        variant="contained"
                                                        disabled={!replyContent || sending}
                                                        endIcon={sending ? <CircularProgress size={16} color="inherit" /> : <SendIcon />}
                                                        sx={{ minHeight: 56, flexShrink: 0 }}
                                                    >
                                                        Send
                                                    </Button>
                                                </Stack>
                                            </Collapse>
                                        </Box>
                                    </Stack>
                                </Box>
                            );
                        })}
                    </Stack>
                )}
            </Paper>
        </>
    );
}
