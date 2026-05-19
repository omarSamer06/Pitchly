import CommentThread from '@/components/campaigns/CommentThread';

// Portal reuses agency thread UI — client/agency avatar colors already keyed off fromClient
const PortalCommentThread = (props) => <CommentThread {...props} />;

export default PortalCommentThread;
