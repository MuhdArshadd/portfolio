export const testFiles = {
    overview: 'Testing Lab',
    heartcare: 'HeartCare.test.js',
    cinema: 'Cinema Booking.test.js',
    expiry: 'ExpiryTrack.test.js',
    mycare: 'MYCare.test.js',
    runs: 'Test runs',
};

export const testPage = file => Object.keys(testFiles).find(key => testFiles[key] === file);
