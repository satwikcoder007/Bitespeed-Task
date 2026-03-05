class ContactDTO {
    constructor(primaryId, emails, phoneNumbers, secondaryIds) {
        this.primaryContactId = primaryId
        this.emails = emails
        this.phoneNumbers = phoneNumbers
        this.secondaryContactIds = secondaryIds
    }
}

export default ContactDTO