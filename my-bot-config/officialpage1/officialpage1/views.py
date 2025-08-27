from django.shortcuts import render
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt

# Hardcoded users
USER_CREDENTIALS = {
    "admin": "admin123",
    "user1": "password1",
    "user2": "password2"
}

@csrf_exempt  # Disable CSRF for testing (not recommended for production)
def login_view(request):
    if request.method == "POST":
        username = request.POST.get("username") 
        password = request.POST.get("password")

        if username in USER_CREDENTIALS and USER_CREDENTIALS[username] == password:
            return JsonResponse({"status": "success", "message": "Login successful"})
        else:
            return JsonResponse({"status": "error", "message": "Invalid credentials"})

    return render(request, "login.html")
