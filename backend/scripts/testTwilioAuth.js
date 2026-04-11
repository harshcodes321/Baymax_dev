require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const twilio = require('twilio');

const sid   = process.env.TWILIO_SID;
const token = process.env.TWILIO_AUTH_TOKEN;
const from  = process.env.TWILIO_PHONE;

console.log('\n🔎 Twilio Credential Check:');
console.log(`  SID        : ${sid}`);
console.log(`  SID length : ${sid?.length} (should be 34)`);
console.log(`  Token      : ${token?.slice(0,6)}...${token?.slice(-4)} (length: ${token?.length}, should be 32)`);
console.log(`  From phone : ${from}`);

const client = twilio(sid, token);

console.log('\n📡 Testing Twilio connection...\n');

client.api.accounts(sid).fetch()
    .then(account => {
        console.log('✅ Authentication SUCCESS!');
        console.log(`   Account Name   : ${account.friendlyName}`);
        console.log(`   Account Status : ${account.status}`);
        console.log(`   Account Type   : ${account.type}`);
    })
    .catch(err => {
        console.error('❌ Authentication FAILED');
        console.error(`   Error Code    : ${err.code}`);
        console.error(`   Error Message : ${err.message}`);
        console.error(`   Status        : ${err.status}`);
        if (err.code === 20003) {
            console.error('\n💡 Error 20003 = Incorrect SID or Auth Token.');
            console.error('   Steps to fix:');
            console.error('   1. Go to https://console.twilio.com');
            console.error('   2. Check Account SID matches exactly (copy-paste, no spaces)');
            console.error('   3. Click the eye icon 👁 to reveal Auth Token, re-copy it');
            console.error('   4. Make sure you are NOT using a Sub-Account SID with Main Account Token');
        }
    })
    .finally(() => process.exit());
