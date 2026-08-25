# FER202 Lecturer Practice Modifications

These are additional changes a lecturer may ask you to implement in `PetProfile.js`.

## Version 2: Reset the Form on Cancel

**Lecturer request:** When the user clicks Cancel, close the form and clear the selected date and error message.

```javascript
const handleCancelApplication = () => {
    setShowApplicationForm(false)
    setMeetAndGreetDate("")
    setError("")
}
```

Replace:

```javascript
onClick={() => setShowApplicationForm(false)}
```

with:

```javascript
onClick={handleCancelApplication}
```

---

## Version 3: Reject a Past Meet & Greet Date

**Lecturer request:** Do not allow a Meet & Greet date earlier than today.

```javascript
const today = new Date().toISOString().slice(0, 10)

if (applicationType === "Meet & Greet" && meetAndGreetDate < today) {
    setError("Please choose today or a future date.")
    return
}
```

The validation should be placed inside `handleApplicationSubmit`, after `event.preventDefault()` and before `setIsSubmitting(true)`.

The date input should also contain:

```javascript
<Form.Control
    type="date"
    min={today}
    value={meetAndGreetDate}
    onChange={event => setMeetAndGreetDate(event.target.value)}
    required
/>
```

---

## Version 4: Show a Success Message

**Lecturer request:** Show a success alert after an application is created.

Import `Alert` if it is not already imported:

```javascript
import { Alert, Button, Card, Col, Container, Form, Row, Badge } from "react-bootstrap";
```

Add this JSX before the application buttons:

```javascript
{submitted && (
    <Alert variant="success" className="mt-3">
        Your {applicationType.toLowerCase()} request was submitted successfully.
    </Alert>
)}
```

The existing success logic already updates the state:

```javascript
if (result.success) {
    setSubmitted(true)
    setShowApplicationForm(false)
}
```

When `submitted` changes to `true`, React re-renders the component and displays the alert.

---

## Version 5: Show the Number of Available Pets

**Lecturer request:** Add the number of available pets to the page heading.

```javascript
const availablePets = pets.filter(pet => pet.status === "Available")
```

Then render:

```javascript
<p className="text-muted">
    {availablePets.length} pet{availablePets.length === 1 ? "" : "s"} available for adoption.
</p>
```

The plural expression makes the text grammatically correct for both one pet and multiple pets.

---

## Version 6: Disable Application for Ineligible Accounts

**Lecturer request:** Only customers can apply for adoption.

```javascript
const canApply = pet.status === "Available" &&
    currentAccount?.role === "customer" &&
    !submitted
```

Use it on both application buttons:

```javascript
disabled={!canApply}
```

A question mark in `currentAccount?.role` is optional chaining. It prevents an error when no user is logged in.

---

## How to Explain the Changes

For every modification, explain these four points:

1. What user problem does the change solve?
2. Which state or variable is involved?
3. Where is the event or validation triggered?
4. What does React re-render after the state changes?
