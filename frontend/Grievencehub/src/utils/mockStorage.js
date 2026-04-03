const COMMENTS_KEY = 'mc_grievance_comments';
const ESCALATIONS_KEY = 'mc_grievance_escalations';

// Initialize if empty
if (!localStorage.getItem(COMMENTS_KEY)) {
  localStorage.setItem(COMMENTS_KEY, JSON.stringify({}));
}
if (!localStorage.getItem(ESCALATIONS_KEY)) {
  localStorage.setItem(ESCALATIONS_KEY, JSON.stringify([]));
}

export const getComments = (grievanceId) => {
  const comments = JSON.parse(localStorage.getItem(COMMENTS_KEY));
  return comments[grievanceId] || [];
};

export const addComment = (grievanceId, authorRole, authorUsername, message) => {
  const comments = JSON.parse(localStorage.getItem(COMMENTS_KEY));
  if (!comments[grievanceId]) {
    comments[grievanceId] = [];
  }
  
  const newComment = {
    id: Date.now(),
    authorRole,
    authorUsername,
    message,
    timestamp: new Date().toISOString()
  };
  
  comments[grievanceId].push(newComment);
  localStorage.setItem(COMMENTS_KEY, JSON.stringify(comments));
  return newComment;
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
