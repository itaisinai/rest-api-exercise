# Coding Exercise: Organization Security Report

## Background

The Sentinel Security Monitor integrates with an external REST API that provides information about:

* Organizations
* Applications
* Users
* Security events

The system already contains API clients, domain types, service classes, a mock REST API, and an existing test suite.

Your task is to extend the existing application with a new capability that produces an organization-level security report.

The goal of the exercise is to evaluate your ability to:

* Understand an unfamiliar TypeScript codebase
* Work with REST APIs
* Combine data from multiple endpoints
* Manipulate and transform data
* Handle asynchronous operations
* Handle partial failures
* Write clear, maintainable code
* Add useful automated tests
* Explain engineering decisions while working

You are not expected to redesign the entire application.

---

# Task

Implement a service that generates a security report for a given organization.

The report should combine information about the organization, its applications, its users, and the security events associated with those applications.

---

# Stage 1: Explore the Existing Codebase

Before writing code:

1. Read the README.
2. Inspect the project structure.
3. Identify:

   * The domain types
   * The API client
   * Existing service conventions
   * Existing HTTP error handling
   * Existing testing conventions
4. Run the current test suite.
5. Run the application or mock API if needed.

Do not make changes during the first few minutes.

Be prepared to briefly explain:

* How the application is structured
* Where the new functionality should live
* Which existing components can be reused
* Which assumptions you are making

---

# Stage 2: Define the Report Model

Add an appropriate TypeScript type for the organization security report.

The report should include:

```ts
{
  organizationId: string;
  organizationName: string;
  applicationCount: number;
  activeApplicationCount: number;
  userCount: number;
  activeUserCount: number;
  totalSecurityEvents: number;
  eventsBySeverity: {
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
  applications: ApplicationSecurityReport[];
}
```

Each application report should include:

```ts
{
  applicationId: string;
  applicationName: string;
  environment: string;
  status: string;
  totalEvents: number;
  criticalEventCount: number;
  highEventCount: number;
  affectedUserCount: number;
  latestEventAt: string | null;
}
```

You may refine the exact types if you believe a different representation is safer or clearer.

Explain any change you make to the proposed structure.

---

# Stage 3: Implement the Core Functionality

Add a new service or extend an existing service with a method similar to:

```ts
getOrganizationSecurityReport(
  organizationId: string
): Promise<OrganizationSecurityReport>
```

The method should:

1. Fetch the organization.
2. Fetch all applications belonging to the organization.
3. Fetch all users belonging to the organization.
4. Fetch all security events for every application.
5. Produce the final aggregated report.

You must support paginated API responses.

Do not assume that a single request returns all available data.

---

# Business Rules

## Applications

* `applicationCount` should include all applications belonging to the organization.
* `activeApplicationCount` should include only applications whose status is `active`.

## Users

* `userCount` should include all users belonging to the organization.
* A user is considered active if `lastLoginAt` exists and occurred within the last 30 days.
* Users without `lastLoginAt` should not be considered active.

For testability, avoid scattering direct calls to `new Date()` throughout the implementation.

You may introduce a small abstraction or optional parameter if useful.

## Security Events

* Count every security event returned by the API.
* Group event counts by severity.
* For each application, calculate:

  * Total number of events
  * Critical event count
  * High event count
  * Number of distinct affected users
  * Timestamp of the latest event
* Events without a `userId` should not contribute to `affectedUserCount`.
* Duplicate `userId` values within the same application should only be counted once.
* If an application has no events, `latestEventAt` should be `null`.

## Ordering

Sort the applications in the report using the following priorities:

1. More critical events first
2. If equal, more high-severity events first
3. If still equal, application name alphabetically

---

# Stage 4: Asynchronous Execution

Fetching security events for applications should not be unnecessarily sequential.

For example, if an organization has five applications, the system should not wait for one application's entire request flow to complete before starting the next one unless there is a clear reason.

At the same time, avoid introducing excessive complexity.

Be prepared to explain:

* Whether you used `Promise.all`, `Promise.allSettled`, or another approach
* What happens when one request fails
* Whether your solution would scale to hundreds of applications
* Whether you would add a concurrency limit in production

You do not need to implement a concurrency-limiting library unless you believe it is necessary.

---

# Stage 5: Error Handling

The external API may return errors such as:

* `404 Not Found`
* `429 Too Many Requests`
* `503 Service Unavailable`
* Network errors
* Request timeouts

Implement the following behavior.

## Organization Failure

If the organization itself cannot be fetched, the report should fail.

Preserve enough error information for the caller to understand what happened.

## Applications or Users Failure

If the applications or users request fails, the report should fail.

A report without these datasets is considered incomplete.

## Security Events Failure

A failure to fetch security events for one application should not necessarily prevent the entire organization report from being generated.

Instead:

* Continue processing the other applications.
* Return the failed application with zero event counts.
* Add a warning to the final report.

Extend the report with:

```ts
warnings: Array<{
  applicationId: string;
  message: string;
}>
```

The warning message should be meaningful but should not expose unnecessary internal implementation details.

Do not silently swallow failures.

---

# Stage 6: Optional Retry Behavior

If time allows, implement retry behavior for retryable failures.

Retry only:

* `429`
* `503`

Requirements:

* Do not retry `400` or `404`.
* Use the existing retry-related configuration if appropriate.
* Limit the number of retry attempts.
* Add a small delay between retries.
* Keep the implementation testable.
* Avoid adding long delays to the test suite.

You may use a fixed delay or simple backoff.

Be prepared to explain the tradeoff.

This stage is optional. Complete the core report and its tests first.

---

# Stage 7: Tests

Add automated tests for the new functionality.

At minimum, test:

1. A report containing multiple applications and users.
2. Correct aggregation of event severities.
3. Correct calculation of distinct affected users.
4. Correct handling of an application with no events.
5. Correct application sorting.
6. Correct active-user calculation.
7. A partial security-event failure that produces a warning.
8. A mandatory request failure that rejects the whole operation.

Prefer focused, deterministic tests.

Your tests should not depend on random mock API behavior.

You may:

* Mock the API client
* Use dependency injection
* Use controlled fixtures
* Add deterministic mock-server behavior

Choose the approach that best fits the existing repository.

Do not rewrite the entire current test infrastructure unless necessary.

---

# Stage 8: Integration

Update the application entry point so it can demonstrate the new report for one organization.

The output does not need to be polished or interactive.

A simple structured output is sufficient, for example:

```ts
console.log(JSON.stringify(report, null, 2));
```

Do not hardcode business results.

It is acceptable to use one existing organization ID for demonstration purposes.

---

# Constraints

* Use TypeScript.
* Reuse the existing API client and utilities where appropriate.
* Do not add a database.
* Do not add a frontend.
* Do not use generative AI tools while completing the exercise.
* Avoid unnecessary external dependencies.
* Do not refactor unrelated code.
* Keep the existing tests passing.
* Add types instead of falling back to `any`.
* Do not optimize prematurely.
* Prefer readable code over clever code.

---

# Expected Deliverables

Your pull request should include:

* The report type or types
* The report-generation implementation
* Pagination support for all relevant endpoints
* Partial failure handling for application event requests
* Automated tests
* A small integration in the application entry point
* A concise PR description

---

# Pull Request Description

Include:

## What changed

A brief summary of the functionality you added.

## Design decisions

Mention two or three important implementation decisions.

For example:

* How API calls are orchestrated
* How partial failures are represented
* How time-dependent active-user logic is tested
* Where pagination logic lives

## Error handling

Describe:

* Which failures reject the report
* Which failures result in warnings
* Whether retries were implemented

## Testing

Describe the main scenarios covered.

## Follow-up improvements

Mention improvements you would consider with more time.

Do not claim that the implementation is production-ready unless you genuinely believe it is.

---

# Interview Discussion Questions

After completing the implementation, be prepared to discuss:

1. Why did you place the new functionality in the selected service?
2. Which API requests can run concurrently?
3. Why did you choose your specific failure-handling strategy?
4. How would the implementation behave with 1,000 applications?
5. How would you prevent overwhelming the external API?
6. Where should retry logic live?
7. How would you handle malformed API responses?
8. Would runtime schema validation be useful here?
9. How would you add caching?
10. What monitoring and metrics would you add in production?
11. What would you change if report generation needed to complete within two seconds?
12. What would you change if the API imposed a strict rate limit?

---

# Suggested Time Allocation

## 0–10 minutes

* Read the codebase
* Run the project
* Explain the current architecture
* Identify the implementation location

## 10–20 minutes

* Clarify assumptions
* Define report types
* Outline the flow

## 20–55 minutes

* Implement the core functionality
* Support pagination
* Aggregate and sort the data

## 55–70 minutes

* Add error handling and warnings
* Handle edge cases

## 70–85 minutes

* Add tests
* Run type checking and linting

## 85–90 minutes

* Review the diff
* Remove debugging code
* Summarize decisions
* Prepare the PR

---

# Definition of Done

The task is complete when:

* The repository builds.
* Type checking passes.
* Existing tests still pass.
* New tests pass.
* The report correctly combines organization, application, user, and event data.
* Pagination is handled.
* Partial event failures produce warnings.
* Mandatory data failures reject the operation.
* The implementation is understandable without a verbal explanation.
* The pull request clearly explains the solution.

Prioritize correctness, reasoning, and communication over finishing every optional requirement.
