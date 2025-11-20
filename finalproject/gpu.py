import torch
print("PyTorch CUDA available:", torch.cuda.is_available())
print("CUDA version in PyTorch:", torch.version.cuda)
print("GPU device count:", torch.cuda.device_count())
