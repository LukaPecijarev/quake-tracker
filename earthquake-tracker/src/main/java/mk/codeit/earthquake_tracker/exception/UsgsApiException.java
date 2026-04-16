package mk.codeit.earthquake_tracker.exception;

public class UsgsApiException extends RuntimeException {
    public UsgsApiException(String message) {
        super(message);
    }

    public UsgsApiException(String message, Throwable cause) {
        super(message, cause);
    }
}