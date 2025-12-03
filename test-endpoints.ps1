# Test AI RFP Management System Endpoints

Write-Host "=== Testing AI RFP Management System ===" -ForegroundColor Cyan

# 1. Test Health Endpoint
Write-Host "`n1. Testing Health Endpoint..." -ForegroundColor Yellow
try {
    $health = Invoke-RestMethod -Uri "http://localhost:5002/api/health" -Method Get
    Write-Host "✓ Health Check: $($health.status) - $($health.message)" -ForegroundColor Green
} catch {
    Write-Host "✗ Health Check Failed: $_" -ForegroundColor Red
}

# 2. Test Get Vendors
Write-Host "`n2. Testing Get Vendors..." -ForegroundColor Yellow
try {
    $vendors = Invoke-RestMethod -Uri "http://localhost:5002/api/vendors" -Method Get
    Write-Host "✓ Vendors Count: $($vendors.vendors.Count)" -ForegroundColor Green
    if ($vendors.vendors.Count -gt 0) {
        Write-Host "  Sample Vendor: $($vendors.vendors[0].name) - $($vendors.vendors[0].email)"
    }
} catch {
    Write-Host "✗ Get Vendors Failed: $_" -ForegroundColor Red
}

# 3. Test Create RFP from Natural Language (AI)
Write-Host "`n3. Testing RFP Creation from Natural Language..." -ForegroundColor Yellow
try {
    $rfpInput = @{
        naturalLanguageInput = "I need to procure 20 laptops with 16GB RAM for our office. Budget is USD 50,000. Need delivery within 30 days. Payment terms net 30."
    } | ConvertTo-Json
    
    $rfpResponse = Invoke-RestMethod -Uri "http://localhost:5002/api/rfps" -Method Post `
        -Body $rfpInput -ContentType "application/json"
    
    if ($rfpResponse.success) {
        Write-Host "✓ RFP Created Successfully" -ForegroundColor Green
        Write-Host "  Title: $($rfpResponse.rfp.title)" -ForegroundColor Cyan
        Write-Host "  Budget: USD $($rfpResponse.rfp.budget)" -ForegroundColor Cyan
        Write-Host "  Items Count: $($rfpResponse.rfp.items.Count)" -ForegroundColor Cyan
        $rfpId = $rfpResponse.rfp._id
    } else {
        Write-Host "✗ RFP Creation failed" -ForegroundColor Red
    }
} catch {
    Write-Host "✗ RFP Creation Error: $_" -ForegroundColor Red
}

# 4. Test Get All RFPs
Write-Host "`n4. Testing Get All RFPs..." -ForegroundColor Yellow
try {
    $rfps = Invoke-RestMethod -Uri "http://localhost:5002/api/rfps" -Method Get
    Write-Host "✓ RFPs Count: $($rfps.rfps.Count)" -ForegroundColor Green
} catch {
    Write-Host "✗ Get RFPs Failed: $_" -ForegroundColor Red
}

# 5. Test Add Vendor
Write-Host "`n5. Testing Add Vendor..." -ForegroundColor Yellow
try {
    $vendorInput = @{
        name = "Tech Solutions Inc"
        email = "sales@techsolutions.com"
        phone = "555-0100"
        address = "123 Tech Street"
    } | ConvertTo-Json
    
    $vendorResponse = Invoke-RestMethod -Uri "http://localhost:5002/api/vendors" -Method Post `
        -Body $vendorInput -ContentType "application/json"
    
    Write-Host "✓ Vendor Added: $($vendorResponse.vendor.name)" -ForegroundColor Green
    $vendorId = $vendorResponse.vendor._id
} catch {
    Write-Host "✗ Add Vendor Failed: $_" -ForegroundColor Red
}

# 6. Test Send RFP to Vendors
if ($rfpId -and $vendorId) {
    Write-Host "`n6. Testing Send RFP to Vendors..." -ForegroundColor Yellow
    try {
        $sendInput = @{
            rfpId = $rfpId
            vendorIds = @($vendorId)
        } | ConvertTo-Json
        
        $sendResponse = Invoke-RestMethod -Uri "http://localhost:5002/api/proposals/send-rfps" -Method Post `
            -Body $sendInput -ContentType "application/json"
        
        Write-Host "✓ RFP Sent to Vendors" -ForegroundColor Green
        Write-Host "  Results: $($sendResponse.results)" -ForegroundColor Cyan
    } catch {
        Write-Host "✗ Send RFP Failed: $_" -ForegroundColor Red
    }
} else {
    Write-Host "`n6. Skipping Send RFP (missing RFP or Vendor ID)" -ForegroundColor Yellow
}

# 7. Test Check for Proposals
Write-Host "`n7. Testing Check for Incoming Proposals..." -ForegroundColor Yellow
try {
    $checkResponse = Invoke-RestMethod -Uri "http://localhost:5002/api/proposals/check" -Method Post -Body '{}' -ContentType "application/json"
    Write-Host "✓ Proposal Check Completed" -ForegroundColor Green
    if ($checkResponse.proposals) {
        Write-Host "  Proposals Found: $($checkResponse.proposals.Count)" -ForegroundColor Cyan
    }
} catch {
    Write-Host "✗ Check Proposals Failed: $_" -ForegroundColor Red
}

Write-Host "`n=== Test Complete ===" -ForegroundColor Cyan
