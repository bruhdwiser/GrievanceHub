const COMMENTS_KEY = 'mc_grievance_comments';
const ESCALATIONS_KEY = 'mc_grievance_escalations';

// Initialize if empty
if (!localStorage.getItem(COMMENTS_KEY)) {
  localStorage.setItem(COMMENTS_KEY, JSON.stringify({}));
}
if (!localStorage.getItem(ESCALATIONS_KEY)) {
  localStorage.setItem(ESCALATIONS_KEY, JSON.stringify([]));
}

export const getComments = (grievanceId, conversationType = null) => {
  const comments = JSON.parse(localStorage.getItem(COMMENTS_KEY));
  const grievanceComments = comments[grievanceId] || [];

  // If conversationType is specified, filter by it
  if (conversationType) {
    return grievanceComments.filter(c => c.conversationType === conversationType);
  }
  return grievanceComments;
};

export const addComment = (grievanceId, authorRole, authorUsername, message, conversationType = 'GENERAL') => {
  const comments = JSON.parse(localStorage.getItem(COMMENTS_KEY));
  if (!comments[grievanceId]) {
    comments[grievanceId] = [];
  }

  const newComment = {
    id: Date.now(),
    authorRole,
    authorUsername,
    message,
    conversationType, // GENERAL, FACULTY_TO_STUDENT, STUDENT_TO_FACULTY, ADMIN_TO_STUDENT, STUDENT_TO_ADMIN, ADMIN_TO_FACULTY, FACULTY_TO_ADMIN
    timestamp: new Date().toISOString()
  };

  comments[grievanceId].push(newComment);
  localStorage.setItem(COMMENTS_KEY, JSON.stringify(comments));
  return newComment;
};

export const getCommentsByType = (grievanceId, conversationType) => {
  return getComments(grievanceId, conversationType);
};

export const escalateGrievance = (grievanceId, facultyName, reason) => {
  const escalations = JSON.parse(localStorage.getItem(ESCALATIONS_KEY));
  
  // Check if already escalated
  if (escalations.find(e => e.grievanceId === grievanceId)) return;

  const newEscalation = {
    grievanceId,
    facultyName,
    reason,
    timestamp: new Date().toISOString()
  };
  
  escalations.push(newEscalation);
  localStorage.setItem(ESCALATIONS_KEY, JSON.stringify(escalations));
};

export const getEscalations = () => {
  return JSON.parse(localStorage.getItem(ESCALATIONS_KEY));
};

export const isEscalated = (grievanceId) => {
  const escalations = getEscalations();
  return escalations.some(e => e.grievanceId === grievanceId);
};
