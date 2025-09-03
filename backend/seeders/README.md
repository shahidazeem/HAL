# Database Seeders

This directory contains scripts for seeding the database with initial data and creating admin users.

## Files

- `seedDatabase.js` - Complete database seeding script (creates admin, Pakistani cities, courts)
- `createAdmin.js` - Simple script to create or update admin user only

## Quick Start

### 1. Create Admin User Only

To create just an admin user:

```bash
npm run create-admin
```

This will create an admin user with:
- **Email**: `admin@legalconnect.com`
- **Password**: `Admin123!`
- **Role**: `admin`
- **Status**: Verified and Active

### 2. Update Admin Password

To update the admin password:

```bash
npm run update-admin-password "NewPassword123!"
```

### 3. Full Database Seeding

To seed the entire database with sample data:

```bash
npm run seed
```

This creates:
- 1 Admin user
- 39 Pakistani cities across all provinces
- 120 courts across different cities
- No lawyer profiles, clients, or cases (clean slate for testing)

### 4. Clear Database

To clear all seeded data:

```bash
npm run seed:clear
```

## Admin User Details

### Default Admin Credentials
- **Email**: `admin@legalconnect.com`
- **Password**: `Admin123!`
- **Role**: `admin`

### Admin User Features
- Full system access
- Can approve/reject lawyer profiles
- Can manage users and cases
- Can view system analytics
- Can manage advertisements

## Pakistani Cities Included

The seeder creates cities from all provinces of Pakistan:

### Punjab
- Lahore, Faisalabad, Rawalpindi, Multan, Gujranwala, Bahawalpur, Sargodha, Sialkot, Sheikhupura, Gujrat, Kasur, Rahim Yar Khan, Sahiwal, Okara, Wah Cantonment, Dera Ghazi Khan, Chiniot, Kamoke, Hafizabad, Sadiqabad, Gujranwala Cantonment, Jhang, Sheikhupura Cantonment, Lahore Cantonment, Rawalpindi Cantonment

### Sindh
- Karachi, Hyderabad, Sukkur, Larkana, Mirpur Khas, Nawabshah, Karachi Cantonment

### Khyber Pakhtunkhwa
- Peshawar, Mardan, Mingora, Peshawar Cantonment

### Balochistan
- Quetta, Quetta Cantonment

### Federal Territory
- Islamabad

## Environment Variables

Make sure your `.env` file has the correct MongoDB URI:

```env
MONGODB_URI=mongodb://localhost:27017/online-lawyer-hiring
# or
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/online-lawyer-hiring
```

## Usage Examples

### Create Admin User
```bash
cd backend
npm run create-admin
```

### Update Admin Password
```bash
cd backend
npm run update-admin-password "MyNewSecurePassword123!"
```

### Full Database Seeding
```bash
cd backend
npm run seed
```

### Run Scripts Directly
```bash
# Create admin
node seeders/createAdmin.js

# Update password
node seeders/createAdmin.js update-password "NewPassword123!"

# Full seeding
node seeders/seedDatabase.js
```

## Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running
- Check your `MONGODB_URI` in `.env` file
- Verify network connectivity

### Duplicate Admin User
- The script checks for existing admin users
- If admin exists, it will show current credentials
- Use `update-admin-password` to change password

### Permission Issues
- Ensure you have write permissions to the database
- Check if your MongoDB user has appropriate roles

## Security Notes

1. **Change Default Password**: Always change the default admin password after first login
2. **Environment Variables**: Keep your `.env` file secure and never commit it to version control
3. **Database Access**: Restrict database access to authorized users only
4. **Regular Updates**: Update admin passwords regularly

## Database Structure

The seeder creates a clean database structure with:

### Users
- 1 Admin user only (no lawyers or clients)

### Cities
- 39 major Pakistani cities across all provinces
- Each city has proper state/province information

### Courts
- 120 courts distributed across cities
- Various court types (Supreme Court, High Court, District Court, etc.)
- Different levels (Federal, State, Local, Appellate, Trial)
- Pakistani contact information (+92 phone numbers, .gov.pk emails)

### Clean Slate
- No lawyer profiles, clients, cases, or reviews
- Perfect for testing the admin dashboard and lawyer verification system
- Admins can manually add lawyers and clients as needed
