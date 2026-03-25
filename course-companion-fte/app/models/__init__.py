# Import all models so SQLModel can discover them for table creation
from app.models.user import User, UserCreate, UserPublic
from app.models.chapter import Chapter, ChapterListItem, ChapterDetail
from app.models.quiz import Quiz, Question, QuizAttempt, QuizPublic, QuestionPublic, QuizResult, QuestionResult
from app.models.progress import UserProgress, StudySession, ProgressStats, StudySessionCreate

__all__ = [
    "User", "UserCreate", "UserPublic",
    "Chapter", "ChapterListItem", "ChapterDetail",
    "Quiz", "Question", "QuizAttempt", "QuizPublic", "QuestionPublic", "QuizResult", "QuestionResult",
    "UserProgress", "StudySession", "ProgressStats", "StudySessionCreate",
]
