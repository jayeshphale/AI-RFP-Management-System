Write-Host "=== Testing AI RFP Management System ===" -ForegroundColor Cyan

# 1. Test Health Endpoint
Write-Host "`n1. Testing Health Endpoint..." -ForegroundColor Yellow
try {
    $health = Invoke-RestMethod -Uri "http://localhost:5002/api/health" -Method Get
    Write-Host "OK Health Check: $($health.status)" -ForegroundColor Green
} catch {
    Write-Host "ERROR Health Check Failed" -ForegroundColor Red
}

# 2. Test Get Vendors
Write-Host "`n2. Testing Get Vendors..." -ForegroundColor Yellow
try {
    $vendors = Invoke-RestMethod -Uri "http://localhost:5002/api/vendors" -Method Get
    Write-Host "OK Vendors Count: $($vendors.vendors.Count)" -ForegroundColor Green
} catch {
    Write-Host "ERROR Get Vendors Failed" -ForegroundColor Red
}

# 3. Test Create RFP from Natural Language (AI)
Write-Host "`n3. Testing RFP Creation from Natural Language..." -ForegroundColor Yellow
try {
    $rfpInput = @{
        naturalLanguageInput = "I need to procure 20 laptops with 16GB RAM. Budget is USD 50,000. Need delivery within 30 days."
    } | ConvertTo-Json
    
    $rfpResponse = Invoke-RestMethod -Uri "http://localhost:5002/api/rfps" -Method Post `
        -Body $rfpInput -ContentType "application/json"
    
    if ($rfpResponse.success) {
        Write-Host "OK RFP Created Successfully" -ForegroundColor Green
        Write-Host "  Title: $($rfpResponse.rfp.title)" -ForegroundColor Cyan
        Write-Host "  Budget: USD $($rfpResponse.rfp.budget)" -ForegroundColor Cyan
        $global:rfpId = $rfpResponse.rfp._id
    }
} catch {
    Write-Host "ERROR RFP Creation Failed" -ForegroundColor Red
}

# 4. Test Add Vendor
Write-Host "`n4. Testing Add Vendor..." -ForegroundColor Yellow
try {
    $vendorInput = @{
        name = "TechCorp"
        email = "sales@techcorp.com"
        phone = "555-0100"
        address = "123 Tech Street"
    } | ConvertTo-Json
    
    $vendorResponse = Invoke-RestMethod -Uri "http://localhost:5002/api/vendors" -Method Post `
        -Body $vendorInput -ContentType "application/json"
    
    Write-Host "OK Vendor Added: $($vendorResponse.vendor.name)" -ForegroundColor Green
    $global:vendorId = $vendorResponse.vendor._id
} catch {
    Write-Host "ERROR Add Vendor Failed" -ForegroundColor Red
}

Write-Host "`n=== Test Complete ===" -ForegroundColor Cyan
